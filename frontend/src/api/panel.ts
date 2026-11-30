import { apiFetch } from '@/api/client'
import type { RequestStatus } from '@/api/seguimiento'

/*
 * Resumen del panel de inicio del personal (GET /panel/resumen).
 * Tipos escritos a mano: `openapi.ts` aún no incluye este endpoint.
 */
export type ResumenPanel = {
  /** Primer día del mes que se mide, YYYY-MM-DD. */
  mes: string
  activas: number
  sin_asignar: number
  en_seguimiento: number
  /** En seguimiento con el SLA en el umbral de riesgo o vencido. */
  requieren_atencion: number
  resueltas_mes: number
  resueltas_mes_con_sla: number
  resueltas_mes_en_tiempo: number
  /** Porcentaje de 0 a 100; `null` si ninguna resuelta del mes tiene acuerdo. */
  cumplimiento_sla_mes: number | null
}

export function getResumenPanel(): Promise<ResumenPanel> {
  return apiFetch<ResumenPanel>('/panel/resumen')
}

/** Un evento de la bitácora de solicitudes (GET /panel/actividad). */
export type EventoActividad = {
  id: string
  solicitud_id: string
  folio: string
  titulo: string
  accion: string
  estatus_nuevo: RequestStatus | null
  autor: string | null
  /** ISO 8601 con zona horaria. */
  fecha: string
}

/**
 * Últimos eventos visibles para quien consulta: todo el servicio para la supervisión;
 * para el técnico, solo lo de sus solicitudes y lo que registró.
 */
export function getActividadPanel(limite = 6): Promise<EventoActividad[]> {
  return apiFetch<EventoActividad[]>(`/panel/actividad?limite=${limite}`)
}
