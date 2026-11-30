"""Genera los PDF de la Entrega final con la carátula y el índice de la documentación de SIGPI.

Uso (desde esta carpeta):  python3 build.py [nombre ...]
Requiere pandoc, pdftotext (poppler) y Node con Playwright (Chromium).
El índice se numera en dos pasadas: se imprime una vez, se busca en qué página cae cada
encabezado y se vuelve a imprimir con los números.
"""

import html
import os
import re
import subprocess
import sys
import tempfile
import unicodedata

sys.dont_write_bytecode = True
import tablero  # noqa: E402

AQUI = os.path.dirname(os.path.abspath(__file__))
SALIDA = os.path.dirname(AQUI)

DOCUMENTOS = {
    "Manual_de_Usuario_SIGPI": "Manual de usuario",
    "Manual_Tecnico_SIGPI": "Manual técnico",
    "Documentacion_General_Sprint_5_SIGPI": "Documentación general del Sprint 5",
    "Guia_IA_SIGPI": "Guía de la IA para programadores",
}

PORTADA = """
<div class="cover">
  <div class="logos"><img src="img/logo_uaem.png" alt="Escudo UAEM"><img src="img/logo_fi.png" alt="Facultad de Ingeniería"></div>
  <div class="uni">UNIVERSIDAD AUTÓNOMA DEL ESTADO DE MÉXICO</div>
  <div class="fac">FACULTAD DE INGENIERÍA</div>
  <div class="ua">Proyecto Integral de Ingeniería de Software</div>
  <hr>
  <div class="title">{title}</div>
  <div class="sub">{subtitle}</div>
  <hr>
  <div class="sub">Sistema Inteligente para la Gestión y Priorización de Incidencias de Soporte Técnico (SIGPI)</div>
  <div class="ver">{ver}</div>
  <div class="lbl">EQUIPO</div>
  <div>Haide Sánchez Gutiérrez · Laura Valeria Rodríguez Morales<br>Jesús Iniesta Valverde · Emmanuel Bernal Espejel</div>
  <div class="lbl">DOCENTE</div>
  <div>Silvia Edith Albarrán Trujillo</div>
  <div class="lbl">METODOLOGÍA</div>
  <div>Modelo de proceso: RUP (Proceso Unificado) | Seguimiento: Scrum</div>
  <div class="date">Toluca de Lerdo, Estado de México · {date}</div>
</div>
"""


def front_matter(md: str) -> dict[str, str]:
    m = re.match(r"---\n(.*?)\n---\n", md, re.S)
    datos = {}
    for linea in (m.group(1) if m else "").splitlines():
        if ":" in linea:
            k, v = linea.split(":", 1)
            datos[k.strip()] = v.strip().strip('"')
    return datos


def texto_plano(fragmento: str) -> str:
    return html.unescape(re.sub(r"<[^>]+>", "", fragmento)).strip()


def normalizar(s: str) -> str:
    s = unicodedata.normalize("NFKC", s)
    return re.sub(r"\s+", " ", s).strip().lower()


def ensamblar(cuerpo: str, meta: dict, encabezados: list, paginas: dict, pie: str) -> str:
    filas = []
    for nivel, ident, texto in encabezados:
        clase = ' class="l2"' if nivel == 2 else ""
        filas.append(
            f'<tr{clase}><td><a href="#{ident}">{html.escape(texto)}</a></td>'
            f'<td class="pg">{paginas.get(ident, "00")}</td></tr>'
        )
    css = open(os.path.join(AQUI, "estilo.css"), encoding="utf-8").read()
    pie_css = '@page { @bottom-left { content: "%s"; } } @page :first { @bottom-left { content: none; } }' % pie
    portada = PORTADA.format(**{k: meta.get(k, "") for k in ("title", "subtitle", "ver", "date")})
    clase_cuerpo = " continuo" if meta.get("saltos") == "no" else ""
    return f"""<!doctype html><html lang="es"><head><meta charset="utf-8">
<title>{html.escape(meta.get('title', ''))} · SIGPI</title>
<style>{css}\n{pie_css}</style></head><body>
{portada}
<div class="indice"><h1>Contenido</h1><table class="toc">{''.join(filas)}</table></div>
<div class="cuerpo{clase_cuerpo}"><span class="inicio-cuerpo">QQINICIOCUERPOQQ</span>{cuerpo}</div>
</body></html>"""


def paginas_de(pdf: str) -> list[str]:
    texto = subprocess.run(["pdftotext", "-layout", pdf, "-"], capture_output=True, text=True, check=True).stdout
    return texto.split("\f")


def numerar(pdf: str, encabezados: list) -> dict:
    paginas = [[normalizar(linea) for linea in p.splitlines()] for p in paginas_de(pdf)]
    # El cuerpo empieza en la página que lleva la marca invisible QQINICIOCUERPOQQ.
    desde = next(i for i, p in enumerate(paginas) if any("qqiniciocuerpoqq" in linea for linea in p))
    resultado = {}
    for _nivel, ident, texto in encabezados:
        clave = normalizar(texto)[:38]
        for i in range(desde, len(paginas)):
            if any(linea.startswith(clave) for linea in paginas[i]):
                resultado[ident] = str(i + 1)
                desde = i
                break
        else:
            print(f"  aviso: no se encontró la página de «{texto}»")
    return resultado


def construir(nombre: str) -> None:
    md_path = os.path.join(AQUI, nombre + ".md")
    md = open(md_path, encoding="utf-8").read()
    meta = front_matter(md)
    # Los tableros Kanban se generan con tablero.py: una línea «@@tablero S3@@» se sustituye.
    md = re.sub(r"^@@tablero (S\d)@@$", lambda m: tablero.tablero(m.group(1)), md, flags=re.M)
    cuerpo = subprocess.run(
        ["pandoc", "-", "-f", "markdown",
         "-t", "html5", "--no-highlight", "--wrap=none"],
        input=md, capture_output=True, text=True, check=True, cwd=AQUI,
    ).stdout
    profundidad = int(meta.get("toc", "2"))
    encabezados = [
        (int(n), ident, texto_plano(t))
        for n, ident, t in re.findall(r'<h([12]) id="([^"]+)"[^>]*>(.*?)</h\1>', cuerpo, re.S)
        if int(n) <= profundidad
    ]
    pie = f"{DOCUMENTOS[nombre]} · SIGPI · Proyecto Integral de Ingeniería de Software"
    pdf = os.path.join(SALIDA, nombre + ".pdf")
    with tempfile.NamedTemporaryFile("w", suffix=".html", dir=AQUI, delete=False, encoding="utf-8") as tmp:
        ruta_html = tmp.name
    try:
        paginas: dict = {}
        for pasada in (1, 2):
            with open(ruta_html, "w", encoding="utf-8") as f:
                f.write(ensamblar(cuerpo, meta, encabezados, paginas, pie))
            subprocess.run(["node", os.path.join(AQUI, "render.js"), ruta_html, pdf], check=True)
            if pasada == 1:
                paginas = numerar(pdf, encabezados)
        total = len(paginas_de(pdf)) - 1
        print(f"{nombre}.pdf · {total} páginas")
    finally:
        os.remove(ruta_html)


if __name__ == "__main__":
    for nombre in sys.argv[1:] or DOCUMENTOS:
        construir(nombre)
