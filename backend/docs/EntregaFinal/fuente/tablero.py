"""Tablero Kanban de los cinco sprints en su estado final (Manual técnico, capítulo 9).

Fuentes: Tablero Kanban v2 (sprints 1 y 2), Tablero Kanban v3 (sprints 3 a 5), Registro de
velocidad del Sprint 2, Retrospectiva del Sprint 4 y Retrospectiva del proyecto (S5-23).

Estados: ok (realizada en el sprint), late (realizada después del cierre), obs (realizada con
observaciones), adel (adelantada en el sprint anterior), todo (sin entregar o sin evidencia).
"""

import html

NOMBRES = {"HS": "Haide S.", "LR": "Laura R.", "JI": "Jesús I.", "EB": "Emmanuel B."}

# (tarjeta, actividad, tipo D/G, responsable, horas, historia, estado, evidencia)
SPRINTS = {
    "S1": [
        ("S1-01", "Visión del producto", "D", "HS", 6, "", "ok", "Visión"),
        ("S1-02", "Diagrama de contexto", "D", "LR", 6, "", "ok", "Diagrama de contexto"),
        ("S1-03", "Arquitectura en capas (ADR)", "D", "JI", 6, "", "ok", "architecture-layers.md"),
        ("S1-04", "Estructura base de FastAPI", "D", "EB", 10, "", "ok", "backend/app"),
        ("S1-05", "Estructura base de React + TS", "D", "HS", 9, "", "ok", "frontend/src"),
        ("S1-06", "Roles y permisos por módulo", "D", "LR", 6, "HU-10.1", "ok", "matriz_permisos.md"),
        ("S1-07", "Modelo de SLA versionado", "D", "JI", 6, "HU-08.1", "ok", "models/sla.py"),
        ("S1-08", "Áreas, especialidades y turnos", "D", "EB", 6, "HU-11.1", "ok", "models/catalog.py"),
        ("S1-09", "Entidad Solicitud y contrato", "D", "LR", 6, "HU-01.1", "ok", "models/request.py"),
        ("S1-10", "Matriz urgencia-impacto", "D", "HS", 6, "HU-02.3", "ok", "domain/priority.py"),
        ("S1-11", "Acta de arranque y roles Scrum", "G", "JI", 4, "", "ok", "Acta"),
        ("S1-12", "Product Backlog v1", "G", "LR", 6, "", "ok", "Product Backlog v1"),
        ("S1-13", "Validación con el Jefe del DTIC-FI", "G", "HS", 3, "", "ok", "Minuta S1-13"),
        ("S1-14", "Plan de gestión de riesgos", "G", "LR", 3, "", "ok", "RiskLog v1"),
    ],
    "S2": [
        ("S2-01", "Modelo relacional y migraciones", "D", "JI", 10, "", "ok", "models/, alembic/"),
        ("S2-02", "Pipeline CI y Docker Compose", "D", "EB", 8, "", "ok", "#2"),
        ("S2-03", "Cliente API tipado", "D", "LR", 9, "", "obs", "07d21c7"),
        ("S2-04", "Servicio de cuentas y roles", "D", "HS", 10, "HU-10.1", "ok", "usuarios"),
        ("S2-05", "Pantalla de usuarios", "D", "JI", 9, "HU-10.1", "ok", "abdcec3"),
        ("S2-06", "Pruebas de cuentas", "D", "EB", 7, "HU-10.1", "ok", "#4, #5"),
        ("S2-07", "Modelo de auditoría inalterable", "D", "LR", 6, "HU-10.3", "ok", "8312379"),
        ("S2-08", "Servicio de auditoría", "D", "LR", 10, "HU-10.3", "ok", "05486b1"),
        ("S2-09", "Pruebas de inalterabilidad", "D", "HS", 7, "HU-10.3", "obs", "#35"),
        ("S2-10", "Servicio del catálogo", "D", "EB", 10, "HU-11.1", "ok", "#3"),
        ("S2-11", "Pantalla del catálogo", "D", "JI", 9, "HU-11.1", "ok", "dce046a"),
        ("S2-12", "Pruebas del catálogo", "D", "JI", 7, "HU-11.1", "ok", "0ec0d8a"),
        ("S2-13", "Servicio de versiones de SLA", "D", "HS", 10, "HU-08.1", "ok", "#6"),
        ("S2-14", "Pantalla de SLA", "D", "EB", 9, "HU-08.1", "ok", "#8"),
        ("S2-15", "Pruebas de SLA", "D", "LR", 7, "HU-08.1", "ok", "#7"),
        ("S2-16", "Alta con folio (RN-02, RN-03)", "D", "JI", 10, "HU-01.1", "ok", "4fbf283"),
        ("S2-17", "Modelo de la bitácora", "D", "HS", 6, "HU-04.1", "ok", "d2a8522"),
        ("S2-18", "Planeación del Sprint 2", "G", "EB", 3, "", "ok", "Sprint Backlog 2"),
        ("S2-19", "Revisión de riesgos", "G", "HS", 3, "", "late", "RiskLog v2"),
        ("S2-20", "Sprint Review 2", "G", "EB", 2, "", "todo", "Sin minuta"),
        ("S2-21", "Retrospectiva y velocidad", "G", "EB", 2, "", "ok", "Registro de velocidad"),
    ],
    "S3": [
        ("S3-01", "Errores y registro de eventos", "D", "LR", 6, "", "ok", "#17"),
        ("S3-02", "Formulario de registro", "D", "EB", 6, "HU-01.1", "ok", "#14"),
        ("S3-03", "Inicio de sesión con JWT", "D", "HS", 6, "HU-01.1", "ok", "#10"),
        ("S3-04", "Login y rutas protegidas", "D", "JI", 6, "HU-01.1", "ok", "3f6134f"),
        ("S3-05", "Pruebas del alta", "D", "JI", 4, "HU-01.1", "ok", "bb87149"),
        ("S3-06", "Servicio de prioridad", "D", "EB", 6, "HU-02.3", "ok", "#12"),
        ("S3-07", "Pruebas de la matriz", "D", "JI", 4, "HU-02.3", "ok", "44f3c2b"),
        ("S3-08", "Endpoint de registro asistido", "D", "HS", 6, "HU-01.3", "ok", "#11"),
        ("S3-09", "Pantalla de registro asistido", "D", "LR", 6, "HU-01.3", "ok", "#18, #24"),
        ("S3-10", "Solicitante «por verificar»", "D", "HS", 5, "HU-01.3", "ok", "#15"),
        ("S3-11", "Pruebas del registro asistido", "D", "LR", 4, "HU-01.3", "ok", "#22"),
        ("S3-12", "Seguimiento y resolución", "D", "HS", 6, "HU-04.1", "ok", "#16"),
        ("S3-13", "Detalle con bitácora", "D", "LR", 6, "HU-04.1", "ok", "#21"),
        ("S3-14", "Pruebas de resolución", "D", "JI", 4, "HU-04.1", "ok", "053459e"),
        ("S3-15", "«En espera» y reloj del SLA", "D", "EB", 6, "HU-04.2", "ok", "#13"),
        ("S3-16", "Motivo de espera en la interfaz", "D", "JI", 6, "HU-04.2", "ok", "17d3de4"),
        ("S3-17", "Pruebas del reloj", "D", "EB", 4, "HU-04.2", "ok", "b8c6f99"),
        ("S3-18", "Planeación del Sprint 3", "G", "EB", 1, "", "ok", "00eff3a"),
        ("S3-19", "Ramas y revisión de PR", "G", "LR", 2, "", "ok", "#19"),
        ("S3-20", "Revisión de riesgos", "G", "HS", 1, "", "ok", "#20"),
        ("S3-21", "Demostración del incremento", "G", "EB", 1, "", "ok", "b41ccdd"),
        ("S3-22", "Retrospectiva y velocidad", "G", "JI", 1, "", "todo", "Sin registro"),
    ],
    "S4": [
        ("S4-01", "Consulta por folio y confirmación", "D", "JI", 6, "HU-04.3", "ok", "#60"),
        ("S4-02", "Vista de estatus del usuario", "D", "JI", 6, "HU-04.3", "ok", "#65"),
        ("S4-03", "Pruebas de consulta y cierre", "D", "HS", 4, "HU-04.3", "ok", "#70"),
        ("S4-04", "Catálogo de eventos de aviso", "D", "EB", 4, "HU-07.1", "ok", "#58"),
        ("S4-05", "Servicio de notificaciones", "D", "LR", 6, "HU-07.1", "ok", "#42"),
        ("S4-06", "Campana de avisos", "D", "HS", 6, "HU-07.1", "ok", "#45"),
        ("S4-07", "Pruebas de avisos", "D", "EB", 4, "HU-07.1", "ok", "#74"),
        ("S4-08", "Monitor del 80 %", "D", "JI", 6, "HU-07.2", "ok", "#62"),
        ("S4-09", "Alertas de riesgo", "D", "JI", 6, "HU-07.2", "ok", "#67"),
        ("S4-10", "Pruebas del umbral de alerta", "D", "EB", 4, "HU-07.2", "ok", "#72"),
        ("S4-11", "Conjunto de datos etiquetado", "D", "HS", 8, "HU-02.1", "ok", "#44"),
        ("S4-12", "Servicio de clasificación", "D", "EB", 6, "HU-02.1", "ok", "#61, #64"),
        ("S4-13", "Clasificación en el alta", "D", "EB", 5, "HU-02.1", "ok", "#69, #71"),
        ("S4-14", "Umbral y cola de revisión", "D", "HS", 6, "HU-02.2", "ok", "#59, #73"),
        ("S4-15", "Pantalla de revisión", "D", "LR", 6, "HU-02.2", "ok", "#43"),
        ("S4-16", "Registro de correcciones", "D", "LR", 6, "HU-02.2", "ok", "#68"),
        ("S4-17", "Pruebas de revisión", "D", "LR", 4, "HU-02.2", "ok", "#76"),
        ("S4-18", "Planeación del Sprint 4", "G", "EB", 1, "", "late", "Sprint Backlog 4"),
        ("S4-19", "Matriz de trazabilidad", "G", "LR", 3, "", "late", "Matriz y .xlsx"),
        ("S4-20", "Revisión de riesgos", "G", "HS", 1, "", "ok", "#77"),
        ("S4-21", "Demostración del incremento", "G", "JI", 1, "", "todo", "Sin notas"),
        ("S4-22", "Retrospectiva y velocidad", "G", "EB", 1, "", "late", "Retrospectiva 4"),
    ],
    "S5": [
        ("S5-01", "Consulta de la bandeja", "D", "LR", 6, "HU-04.6", "ok", "#79"),
        ("S5-02", "Tabla de bandeja con filtros", "D", "HS", 6, "HU-04.6", "obs", "#87"),
        ("S5-03", "Pruebas de la bandeja", "D", "EB", 4, "HU-04.6", "obs", "#79"),
        ("S5-04", "Consulta de la cola de revisión", "D", "JI", 6, "HU-02.5", "adel", "#59"),
        ("S5-05", "Vista de la cola de revisión", "D", "EB", 6, "HU-02.5", "adel", "#43"),
        ("S5-06", "Pruebas de orden y estado vacío", "D", "JI", 4, "HU-02.5", "adel", "#59"),
        ("S5-07", "Entrenamiento y evaluación", "D", "HS", 8, "HU-02.1", "ok", "#81, #84"),
        ("S5-08", "Pruebas de desempeño (< 5 s)", "D", "HS", 4, "HU-02.1", "adel", "#61"),
        ("S5-09", "Fórmula del puntaje", "D", "JI", 4, "HU-03.1", "ok", "#82"),
        ("S5-10", "Servicio de asignación", "D", "EB", 6, "HU-03.1", "ok", "#82"),
        ("S5-11", "Cambio de estatus y aviso", "D", "LR", 5, "HU-03.1", "ok", "#82"),
        ("S5-12", "Desglose del puntaje", "D", "LR", 6, "HU-03.1", "ok", "#91"),
        ("S5-13", "Pruebas de asignación", "D", "LR", 4, "HU-03.1", "ok", "#90"),
        ("S5-14", "Carga máxima y prioridad P1", "D", "HS", 6, "HU-03.3", "ok", "#94"),
        ("S5-15", "Temporizador de P1 (5 min)", "D", "JI", 6, "HU-03.3", "todo", "Deuda D-01"),
        ("S5-16", "Pruebas de escenarios de carga", "D", "LR", 4, "HU-03.3", "ok", "#94"),
        ("S5-17", "Cobertura de pruebas", "D", "EB", 4, "", "ok", "#109, #112"),
        ("S5-18", "Guía de despliegue", "D", "EB", 4, "", "ok", "#92"),
        ("S5-19", "Manual de usuario", "D", "JI", 4, "", "ok", "#93, #119"),
        ("S5-20", "Planeación del Sprint 5", "G", "EB", 1, "", "late", "Sprint Backlog 5"),
        ("S5-21", "Pruebas de aceptación", "G", "JI", 3, "", "ok", "#111, #118"),
        ("S5-22", "Presentación final y demo", "G", "HS", 3, "", "ok", "#121"),
        ("S5-23", "Retrospectiva del proyecto", "G", "EB", 2, "", "ok", "#121"),
        ("S5-24", "Product Backlog v5", "G", "LR", 1, "", "ok", "#121"),
    ],
}

ETIQUETAS = {"late": "a posteriori", "obs": "con observaciones", "adel": "adelantada"}


def _tarjeta(t) -> str:
    ident, actividad, tipo, resp, horas, hu, estado, evid = t
    clase = "card g" if tipo == "G" else "card"
    etiqueta = f' <span class="t {estado}">{ETIQUETAS[estado]}</span>' if estado in ETIQUETAS else ""
    meta = " · ".join(x for x in (NOMBRES[resp], f"{horas} h", hu) if x)
    return (
        f'<div class="{clase}"><b>{ident}</b> {html.escape(actividad)}{etiqueta}<br>'
        f'<span class="m">{meta} · {html.escape(evid)}</span></div>'
    )


def tablero(sprint: str) -> str:
    tarjetas = SPRINTS[sprint]
    hechas = [t for t in tarjetas if t[6] != "todo"]
    pendientes = [t for t in tarjetas if t[6] == "todo"]
    vacio = '<div class="vacio">Sin tarjetas</div>'
    return (
        '<div class="board">'
        f'<div class="col todo"><h4>POR HACER ({len(pendientes)})</h4>'
        f'{"".join(map(_tarjeta, pendientes)) or vacio}</div>'
        '<div class="col wip"><h4>EN ELABORACIÓN (0)</h4>'
        '<div class="vacio">Al cierre no quedan tarjetas en curso</div></div>'
        f'<div class="col done"><h4>REALIZADO ({len(hechas)})</h4>'
        f'<div class="cards">{"".join(map(_tarjeta, hechas))}</div></div>'
        "</div>"
    )


def resumen(sprint: str) -> tuple[int, int, int, int]:
    """Tarjetas, horas comprometidas, tarjetas realizadas y horas realizadas."""
    t = SPRINTS[sprint]
    hechas = [x for x in t if x[6] != "todo"]
    return len(t), sum(x[4] for x in t), len(hechas), sum(x[4] for x in hechas)


if __name__ == "__main__":
    for s in SPRINTS:
        print(s, resumen(s))
