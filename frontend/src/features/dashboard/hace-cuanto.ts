const tiempoRelativo = new Intl.RelativeTimeFormat('es', { numeric: 'auto' })

/**
 * «hace 5 minutos», «hace 2 horas», «ayer»… respecto de `ahora`.
 * Una fecha posterior a `ahora` (relojes desfasados) se muestra como «hace un momento».
 */
export function haceCuanto(fechaIso: string, ahora = new Date()): string {
  const segundos = (ahora.getTime() - new Date(fechaIso).getTime()) / 1000
  if (segundos < 60) return 'hace un momento'
  const minutos = Math.floor(segundos / 60)
  if (minutos < 60) return tiempoRelativo.format(-minutos, 'minute')
  const horas = Math.floor(minutos / 60)
  if (horas < 24) return tiempoRelativo.format(-horas, 'hour')
  return tiempoRelativo.format(-Math.floor(horas / 24), 'day')
}
