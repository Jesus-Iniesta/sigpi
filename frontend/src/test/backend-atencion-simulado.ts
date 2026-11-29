import type {
  RequestDetail,
  RequestLogEntry,
  RequestStatus,
} from '@/api/seguimiento'

/*
 * Backend simulado, con estado, para las acciones de atención de una solicitud
 * (S5-26, HU-04.1 y HU-04.2). Guarda la solicitud y su bitácora y responde a las
 * rutas que usa la pantalla de detalle con las mismas reglas de transición que
 * `backend/app/domain/estados.py` y los servicios `seguimiento_service.py` y
 * `sla_clock_service.py`: si la transición no es válida responde 409.
 *
 * Cualquier otra ruta se anota en `rutasDesconocidas` y la petición falla, para
 * que la prueba pueda exigir que ninguna llamada quede sin respuesta simulada.
 */

// Copia de `backend/app/domain/estados.py`.
const ESTADOS_QUE_PUEDEN_ESPERAR: readonly RequestStatus[] = [
  'assigned',
  'in_progress',
]
const ESTADOS_QUE_PUEDEN_INICIAR: readonly RequestStatus[] = ['assigned']
const ESTADOS_QUE_PUEDEN_RESOLVER: readonly RequestStatus[] = [
  'assigned',
  'in_progress',
]
const ESTADOS_QUE_ADMITEN_DIAGNOSTICO: readonly RequestStatus[] = [
  'assigned',
  'in_progress',
  'waiting',
]
const ESTADO_AL_REANUDAR: RequestStatus = 'in_progress'

// Copia de `_MOTIVOS` en `sla_clock_service.py`.
const MOTIVOS: Record<string, string> = {
  external_input: 'insumo externo',
  user_information: 'información del solicitante',
}

export type AsignacionSimulada = {
  id: string
  request_id: string
  technician_id: string
  full_name: string
  score: number | null
  score_breakdown: string | null
  components: { concepto: string; puntos: number; detalle: string }[]
  is_automatic: boolean
  assigned_at: string
}

export type BackendAtencionSimulado = {
  fetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>
  /** Estado actual de la solicitud guardada. */
  solicitud: () => RequestDetail
  /** Entradas de la bitácora, de la más antigua a la más reciente. */
  bitacora: () => RequestLogEntry[]
  /** Peticiones sin respuesta simulada, como `MÉTODO /ruta`. */
  rutasDesconocidas: string[]
  /** Peticiones atendidas, como `MÉTODO /ruta`, en orden. */
  peticiones: string[]
}

type Opciones = {
  solicitud: RequestDetail
  bitacora?: RequestLogEntry[]
  /** Autor de las entradas nuevas de la bitácora (el usuario de la sesión). */
  autorId: string
  asignacion?: AsignacionSimulada | null
}

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

/** Cuerpo de error con la forma uniforme del backend (`app/core/exceptions.py`). */
function conflicto(detail: string): Response {
  return json(409, { detail, code: 'conflict', request_id: null, extra: {} })
}

function validacion(campo: string): Response {
  return json(422, {
    detail: [
      {
        type: 'string_too_short',
        loc: ['body', campo],
        msg: 'String should have at least 1 character',
      },
    ],
    code: 'validation_error',
    request_id: null,
    extra: {},
  })
}

function leerCuerpo(init?: RequestInit): Record<string, unknown> {
  if (typeof init?.body !== 'string') return {}
  return JSON.parse(init.body) as Record<string, unknown>
}

function textoNoVacio(valor: unknown): valor is string {
  return typeof valor === 'string' && valor.length > 0
}

export function crearBackendAtencionSimulado({
  solicitud: inicial,
  bitacora: bitacoraInicial = [],
  autorId,
  asignacion = null,
}: Opciones): BackendAtencionSimulado {
  let solicitud: RequestDetail = { ...inicial }
  const bitacora: RequestLogEntry[] = [...bitacoraInicial]
  // Inicio de la pausa abierta del SLA, si la hay.
  let pausaDesde: number | null = null
  // Reloj simulado: avanza un minuto por cada acción para que las fechas difieran.
  let reloj = Date.parse(solicitud.updated_at)
  const rutasDesconocidas: string[] = []
  const peticiones: string[] = []

  const ahora = () => {
    reloj += 60_000
    return new Date(reloj).toISOString()
  }

  const anotar = (
    previous: RequestStatus | null,
    next: RequestStatus | null,
    action: string,
    notes: string | null,
    createdAt: string,
  ) => {
    bitacora.push({
      id: `log-${bitacora.length + 1}`,
      request_id: solicitud.id,
      author_id: autorId,
      previous_status: previous,
      new_status: next,
      action,
      notes,
      created_at: createdAt,
    })
  }

  const actualizar = (cambios: Partial<RequestDetail>, corte: string) => {
    solicitud = { ...solicitud, ...cambios, updated_at: corte }
    return json(200, solicitud)
  }

  const acciones: Record<string, (init?: RequestInit) => Response> = {
    iniciar: () => {
      const previous = solicitud.status
      if (!ESTADOS_QUE_PUEDEN_INICIAR.includes(previous)) {
        return conflicto(
          `una solicitud en estado ${previous} no puede iniciar su atención`,
        )
      }
      const corte = ahora()
      anotar(previous, 'in_progress', 'Atención iniciada', null, corte)
      return actualizar(
        {
          status: 'in_progress',
          first_response_at: solicitud.first_response_at ?? corte,
        },
        corte,
      )
    },

    diagnostico: (init) => {
      const { diagnosis } = leerCuerpo(init)
      if (!textoNoVacio(diagnosis)) return validacion('diagnosis')
      const status = solicitud.status
      if (!ESTADOS_QUE_ADMITEN_DIAGNOSTICO.includes(status)) {
        return conflicto(
          `una solicitud en estado ${status} no admite diagnóstico`,
        )
      }
      const corte = ahora()
      const accion = solicitud.diagnosis
        ? 'Diagnóstico actualizado'
        : 'Diagnóstico registrado'
      anotar(status, status, accion, diagnosis, corte)
      return actualizar({ diagnosis }, corte)
    },

    espera: (init) => {
      const { reason, detail } = leerCuerpo(init)
      if (typeof reason !== 'string' || !(reason in MOTIVOS)) {
        return validacion('reason')
      }
      const previous = solicitud.status
      if (!ESTADOS_QUE_PUEDEN_ESPERAR.includes(previous)) {
        return conflicto(
          `una solicitud en estado ${previous} no puede pasar a «En espera»`,
        )
      }
      const corte = ahora()
      pausaDesde = Date.parse(corte)
      const base = `Motivo: ${MOTIVOS[reason]}.`
      const nota = textoNoVacio(detail) ? `${base} ${detail}` : base
      anotar(previous, 'waiting', 'Reloj del SLA suspendido', nota, corte)
      return actualizar({ status: 'waiting' }, corte)
    },

    reanudar: () => {
      if (solicitud.status !== 'waiting' || pausaDesde === null) {
        return conflicto('la solicitud no está en «En espera»')
      }
      const corte = ahora()
      const minutos = Math.round((Date.parse(corte) - pausaDesde) / 60_000)
      pausaDesde = null
      anotar(
        'waiting',
        ESTADO_AL_REANUDAR,
        'Reloj del SLA reanudado',
        `Tiempo en espera: ${minutos} min.`,
        corte,
      )
      return actualizar({ status: ESTADO_AL_REANUDAR }, corte)
    },

    resolver: (init) => {
      const { solution, diagnosis } = leerCuerpo(init)
      if (!textoNoVacio(solution)) return validacion('solution')
      if (diagnosis !== undefined && !textoNoVacio(diagnosis)) {
        return validacion('diagnosis')
      }
      const previous = solicitud.status
      if (!ESTADOS_QUE_PUEDEN_RESOLVER.includes(previous)) {
        return conflicto(
          `una solicitud en estado ${previous} no puede resolverse`,
        )
      }
      const corte = ahora()
      // El reloj simulado no descuenta las pausas: basta con un número fijo.
      const resolutionMinutes = 42
      anotar(
        previous,
        'resolved',
        'Solicitud resuelta',
        `Solución aplicada: ${solution}\n` +
          `Tiempo efectivo de resolución: ${resolutionMinutes} min.\n` +
          'Se solicita al solicitante confirmar la solución.',
        corte,
      )
      return actualizar(
        {
          status: 'resolved',
          solution,
          diagnosis: diagnosis ?? solicitud.diagnosis,
          resolved_at: corte,
          first_response_at: solicitud.first_response_at ?? corte,
          resolution_minutes: resolutionMinutes,
        },
        corte,
      )
    },

    confirmar: (init) => {
      const { notes } = leerCuerpo(init)
      const previous = solicitud.status
      if (previous !== 'resolved') {
        return conflicto(
          `una solicitud en estado ${previous} no puede confirmarse`,
        )
      }
      const corte = ahora()
      anotar(
        previous,
        'closed',
        'Solicitud confirmada',
        textoNoVacio(notes) ? notes : null,
        corte,
      )
      return actualizar({ status: 'closed', closed_at: corte }, corte)
    },
  }

  const responder = (metodo: string, ruta: string, init?: RequestInit) => {
    const base = `/solicitudes/${solicitud.id}`
    if (metodo === 'GET' && ruta === base) return json(200, solicitud)
    if (metodo === 'GET' && ruta === `${base}/bitacora`) {
      return json(200, bitacora)
    }
    if (metodo === 'GET' && ruta === `/asignaciones/${solicitud.id}`) {
      return json(200, asignacion)
    }
    if (metodo === 'POST' && ruta.startsWith(`${base}/`)) {
      const accion = acciones[ruta.slice(base.length + 1)]
      if (accion) return accion(init)
    }
    return null
  }

  const fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(input instanceof Request ? input.url : String(input))
    const metodo = (init?.method ?? 'GET').toUpperCase()
    const peticion = `${metodo} ${url.pathname}${url.search}`
    const respuesta = url.search ? null : responder(metodo, url.pathname, init)
    if (!respuesta) {
      rutasDesconocidas.push(peticion)
      throw new Error(`Ruta sin respuesta simulada: ${peticion}`)
    }
    peticiones.push(peticion)
    return respuesta
  }

  return {
    fetch,
    solicitud: () => solicitud,
    bitacora: () => bitacora,
    rutasDesconocidas,
    peticiones,
  }
}
