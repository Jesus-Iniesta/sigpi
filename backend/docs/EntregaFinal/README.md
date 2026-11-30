# Entrega final de SIGPI

Documentos de la entrega final, con la carátula y el índice del resto de la documentación
del proyecto.

| Documento | Contenido |
|---|---|
| [Manual de usuario](Manual_de_Usuario_SIGPI.pdf) | Uso de SIGPI separado por perfil: Solicitante, Técnico de soporte, Jefe del Departamento, Administrador y perfiles de consulta, con capturas de cada vista |
| [Manual técnico](Manual_Tecnico_SIGPI.pdf) | Requerimientos implementados en cada sprint, arquitectura y diagramas, API, despliegue, pruebas, riesgos y tablero Kanban de los cinco sprints |
| [Documentación general del Sprint 5](Documentacion_General_Sprint_5_SIGPI.pdf) | Objetivo, planeación, lo construido, pull requests, pruebas y aceptación, entregables, velocidad, riesgos y pendientes del último sprint |
| [Guía de la IA para programadores](Guia_IA_SIGPI.pdf) ([Markdown](fuente/Guia_IA_SIGPI.md)) | Cómo funciona el clasificador automático de solicitudes: recorrido en el alta, modelo Naive Bayes y reglas, datos, métricas, umbral y revisión, reentrenamiento, configuración y recetas para modificarlo |
| [Presentación ejecutiva final](Presentacion_Ejecutiva_SIGPI.pptx) | 13 diapositivas en PowerPoint para la presentación final: problema, solución, metodología, arquitectura, alcance, calidad, clasificador, velocidad, demostración, deuda, lecciones y siguientes pasos. Cada diapositiva lleva en las notas lo que se dice |

## Fuentes y regeneración

La carpeta [`fuente/`](fuente) tiene el texto de cada documento en Markdown, las capturas y
diagramas (`img/`), el código Mermaid de los diagramas (`diagramas/`) y los datos del tablero
Kanban (`tablero.py`).

Para regenerar los PDF hacen falta `pandoc`, `pdftotext` (poppler) y Node con Playwright:

```bash
cd backend/docs/EntregaFinal/fuente
# Solo si cambió algún diagrama (requiere mermaid 11: npm install mermaid@11.4.1)
MERMAID_JS=/ruta/a/node_modules/mermaid/dist/mermaid.min.js node diagramas.js   # o solo: node diagramas.js ia-alta.mmd
python3 build.py            # todos los documentos
python3 build.py Manual_Tecnico_SIGPI   # uno solo
```

`build.py` imprime cada documento dos veces: en la primera busca en qué página cae cada
encabezado y en la segunda escribe esos números en el índice.

Las capturas se tomaron el 29 de noviembre de 2026 con la rama `main` y datos de ejemplo
ficticios (folios `SIG-0001` a `SIG-0007`).
