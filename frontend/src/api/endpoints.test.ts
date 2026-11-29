import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  asignarTecnico,
  getAsignacionVigente,
  getPropuestaAsignacion,
} from '@/api/asignaciones'
import { getBandeja } from '@/api/bandeja'
import {
  createArea,
  createCategory,
  createShift,
  createSpecialty,
  getAreas,
  getCatalogOptions,
  getCategories,
  getCategoriesByArea,
  getOrganizationalUnits,
  getShifts,
  getSpecialties,
  getSpecialtiesByCategory,
  getTechnicians,
  getTechniciansBySpecialty,
  updateTechnician,
} from '@/api/catalog'
import {
  getEstadoClasificador,
  guardarUmbral,
  reentrenarClasificador,
} from '@/api/clasificador'
import { getHealth } from '@/api/health'
import {
  confirmarMiSolicitud,
  getMiSolicitud,
  getMisSolicitudes,
} from '@/api/mis-solicitudes'
import {
  getAvisos,
  getAvisosSinLeer,
  marcarAvisoLeido,
  marcarTodosLosAvisosLeidos,
} from '@/api/notificaciones'
import { getRevisionQueue, submitRevision } from '@/api/revision'
import { getRequestDetail, getRequestLog } from '@/api/seguimiento'
import {
  CONTRATO_NOMBRE_POR_DEFECTO,
  createSlaAgreement,
  getEffectiveSla,
  getSlaAgreements,
  getSlaOptions,
  getSlaVersions,
  nombreDeContrato,
  publishSlaVersion,
} from '@/api/sla'
import {
  createAssistedRequest,
  createRequest,
  listRequests,
  putRequestOnHold,
} from '@/api/solicitudes'
import {
  createUser,
  deactivateUser,
  getUsers,
  updateUser,
} from '@/api/usuarios'

/*
 * Contrato de las funciones de `src/api`: cada una debe pedir la ruta, el método y el
 * cuerpo que espera el backend. Se simula `fetch` y se revisa la petición que sale.
 */

let fetchMock: ReturnType<typeof vi.fn>

function respuestaJson(cuerpo: unknown) {
  return new Response(JSON.stringify(cuerpo), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
}

/** Devuelve la ruta (sin el host), el método y el cuerpo de la última petición. */
function ultimaPeticion() {
  const [url, init] = fetchMock.mock.calls.at(-1) as [string, RequestInit]
  const { pathname, search } = new URL(url)
  return {
    ruta: `${pathname}${search}`,
    metodo: init.method ?? 'GET',
    cuerpo: init.body ? JSON.parse(String(init.body)) : undefined,
  }
}

beforeEach(() => {
  fetchMock = vi.fn(async () => respuestaJson({}))
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('asignaciones', () => {
  it('pide la propuesta, asigna y consulta la asignación vigente', async () => {
    await getPropuestaAsignacion('req-1')
    expect(ultimaPeticion()).toMatchObject({
      ruta: '/asignaciones/req-1/propuesta',
      metodo: 'GET',
    })

    await asignarTecnico('req-1', 'tec-9')
    expect(ultimaPeticion()).toEqual({
      ruta: '/asignaciones/req-1',
      metodo: 'POST',
      cuerpo: { technician_id: 'tec-9' },
    })

    await getAsignacionVigente('req-1')
    expect(ultimaPeticion()).toMatchObject({
      ruta: '/asignaciones/req-1',
      metodo: 'GET',
    })
  })
})

describe('bandeja', () => {
  it('sin filtros pide /bandeja sin parámetros', async () => {
    await getBandeja()
    expect(ultimaPeticion().ruta).toBe('/bandeja')
  })

  it('agrega estatus, prioridad y todas cuando se piden', async () => {
    await getBandeja({ estatus: 'in_progress', prioridad: 'P1', todas: true })
    expect(ultimaPeticion().ruta).toBe(
      '/bandeja?estatus=in_progress&prioridad=P1&todas=true',
    )
  })

  it('ignora filtros vacíos', async () => {
    await getBandeja({ estatus: '', prioridad: '', todas: false })
    expect(ultimaPeticion().ruta).toBe('/bandeja')
  })
})

describe('catálogo', () => {
  it('las consultas piden la ruta correcta', async () => {
    const casos: [() => Promise<unknown>, string][] = [
      [getCatalogOptions, '/catalog/options'],
      [getAreas, '/catalog/areas'],
      [getOrganizationalUnits, '/catalog/organizational-units'],
      [getCategories, '/catalog/categories'],
      [() => getCategoriesByArea('a b'), '/catalog/categories?area_id=a%20b'],
      [getSpecialties, '/catalog/specialties'],
      [
        () => getSpecialtiesByCategory('c/1'),
        '/catalog/specialties?category_id=c%2F1',
      ],
      [getShifts, '/catalog/shifts'],
      [getTechnicians, '/catalog/technicians'],
      [
        () => getTechniciansBySpecialty('e-1'),
        '/catalog/technicians?specialty_id=e-1',
      ],
    ]
    for (const [llamada, ruta] of casos) {
      await llamada()
      expect(ultimaPeticion()).toMatchObject({ ruta, metodo: 'GET' })
    }
  })

  it('las altas y la edición envían el cuerpo con el método correcto', async () => {
    await createArea({ name: 'Redes' } as unknown as Parameters<
      typeof createArea
    >[0])
    expect(ultimaPeticion()).toEqual({
      ruta: '/catalog/areas',
      metodo: 'POST',
      cuerpo: { name: 'Redes' },
    })

    await createCategory({ name: 'Wifi' } as unknown as Parameters<
      typeof createCategory
    >[0])
    expect(ultimaPeticion()).toMatchObject({
      ruta: '/catalog/categories',
      metodo: 'POST',
    })

    await createSpecialty({ name: 'Fibra' } as unknown as Parameters<
      typeof createSpecialty
    >[0])
    expect(ultimaPeticion()).toMatchObject({
      ruta: '/catalog/specialties',
      metodo: 'POST',
    })

    await createShift({ name: 'Matutino' } as unknown as Parameters<
      typeof createShift
    >[0])
    expect(ultimaPeticion()).toMatchObject({
      ruta: '/catalog/shifts',
      metodo: 'POST',
    })

    await updateTechnician('u-1', { max_load: 5 } as unknown as Parameters<
      typeof updateTechnician
    >[1])
    expect(ultimaPeticion()).toEqual({
      ruta: '/catalog/technicians/u-1',
      metodo: 'PATCH',
      cuerpo: { max_load: 5 },
    })
  })
})

describe('clasificador', () => {
  it('consulta el estado, guarda el umbral y reentrena', async () => {
    await getEstadoClasificador()
    expect(ultimaPeticion()).toMatchObject({
      ruta: '/clasificador/estado',
      metodo: 'GET',
    })

    await guardarUmbral(0.8)
    expect(ultimaPeticion()).toEqual({
      ruta: '/clasificador/umbral',
      metodo: 'PUT',
      cuerpo: { umbral: 0.8 },
    })

    await reentrenarClasificador()
    expect(ultimaPeticion()).toMatchObject({
      ruta: '/clasificador/reentrenar',
      metodo: 'POST',
    })
  })
})

describe('health', () => {
  it('pide /health y devuelve la respuesta', async () => {
    fetchMock.mockResolvedValueOnce(respuestaJson({ status: 'ok' }))
    await expect(getHealth()).resolves.toEqual({ status: 'ok' })
    expect(ultimaPeticion().ruta).toBe('/health')
  })
})

describe('mis solicitudes', () => {
  it('lista, consulta por folio y confirma con notas', async () => {
    await getMisSolicitudes()
    expect(ultimaPeticion().ruta).toBe('/mis-solicitudes')

    await getMiSolicitud('SIG 1')
    expect(ultimaPeticion().ruta).toBe('/mis-solicitudes/SIG%201')

    await confirmarMiSolicitud('SIG-1', 'Todo bien')
    expect(ultimaPeticion()).toEqual({
      ruta: '/mis-solicitudes/SIG-1/confirmar',
      metodo: 'POST',
      cuerpo: { notes: 'Todo bien' },
    })
  })

  it('confirmar sin notas envía notes en null', async () => {
    await confirmarMiSolicitud('SIG-1')
    expect(ultimaPeticion().cuerpo).toEqual({ notes: null })
  })
})

describe('notificaciones', () => {
  it('sin opciones pide /notificaciones sin parámetros', async () => {
    await getAvisos()
    expect(ultimaPeticion().ruta).toBe('/notificaciones')
  })

  it('agrega solo no leídos, límite y desplazamiento', async () => {
    await getAvisos({ onlyUnread: true, limit: 10, offset: 0 })
    expect(ultimaPeticion().ruta).toBe(
      '/notificaciones?only_unread=true&limit=10&offset=0',
    )
  })

  it('devuelve el contador de no leídos', async () => {
    fetchMock.mockResolvedValueOnce(respuestaJson({ unread: 3 }))
    await expect(getAvisosSinLeer()).resolves.toBe(3)
    expect(ultimaPeticion().ruta).toBe('/notificaciones/contador')
  })

  it('marca uno o todos como leídos', async () => {
    await marcarAvisoLeido('av-1')
    expect(ultimaPeticion()).toMatchObject({
      ruta: '/notificaciones/av-1/leer',
      metodo: 'POST',
    })

    await marcarTodosLosAvisosLeidos()
    expect(ultimaPeticion()).toMatchObject({
      ruta: '/notificaciones/leer-todas',
      metodo: 'POST',
    })
  })
})

describe('revisión', () => {
  it('pide la cola y envía la corrección', async () => {
    await getRevisionQueue()
    expect(ultimaPeticion().ruta).toBe('/revision/cola')

    const correccion = {
      category_id: 'cat-1',
      urgency: 2,
      impact: 3,
      justification: 'Es de redes',
    }
    await submitRevision('res-1', correccion)
    expect(ultimaPeticion()).toEqual({
      ruta: '/revision/res-1/correccion',
      metodo: 'POST',
      cuerpo: correccion,
    })
  })
})

describe('seguimiento', () => {
  it('pide el detalle y la bitácora de la solicitud', async () => {
    await getRequestDetail('req-1')
    expect(ultimaPeticion().ruta).toBe('/solicitudes/req-1')

    await getRequestLog('req-1')
    expect(ultimaPeticion().ruta).toBe('/solicitudes/req-1/bitacora')
  })
})

describe('SLA', () => {
  it('consulta opciones y acuerdos, y da de alta un acuerdo', async () => {
    await getSlaOptions()
    expect(ultimaPeticion().ruta).toBe('/sla/options')

    await getSlaAgreements()
    expect(ultimaPeticion().ruta).toBe('/sla/agreements')

    await createSlaAgreement({
      service_type: 'general',
    } as unknown as Parameters<typeof createSlaAgreement>[0])
    expect(ultimaPeticion()).toEqual({
      ruta: '/sla/agreements',
      metodo: 'POST',
      cuerpo: { service_type: 'general' },
    })
  })

  it('lista versiones con o sin prioridad y publica una nueva', async () => {
    await getSlaVersions('ag-1')
    expect(ultimaPeticion().ruta).toBe('/sla/agreements/ag-1/versions')

    await getSlaVersions('ag-1', 'P2')
    expect(ultimaPeticion().ruta).toBe(
      '/sla/agreements/ag-1/versions?priority=P2',
    )

    await publishSlaVersion('ag-1', { times: [] } as unknown as Parameters<
      typeof publishSlaVersion
    >[1])
    expect(ultimaPeticion()).toEqual({
      ruta: '/sla/agreements/ag-1/versions',
      metodo: 'POST',
      cuerpo: { times: [] },
    })
  })

  it('el SLA efectivo agrega categoría y fecha solo si se dan', async () => {
    await getEffectiveSla({ priority: 'P1' })
    expect(ultimaPeticion().ruta).toBe('/sla/effective?priority=P1')

    await getEffectiveSla({
      priority: 'P3',
      categoryId: 'cat-1',
      at: '2026-11-27',
    })
    expect(ultimaPeticion().ruta).toBe(
      '/sla/effective?priority=P3&category_id=cat-1&at=2026-11-27',
    )
  })

  it('nombreDeContrato lee filename* y filename, y usa el predeterminado', () => {
    expect(nombreDeContrato(null)).toBe(CONTRATO_NOMBRE_POR_DEFECTO)
    expect(
      nombreDeContrato("attachment; filename*=UTF-8''contrato%20a%C3%B1o.pdf"),
    ).toBe('contrato año.pdf')
    expect(nombreDeContrato('attachment; filename="sla-2026.pdf"')).toBe(
      'sla-2026.pdf',
    )
    expect(nombreDeContrato('attachment; filename=simple.pdf')).toBe(
      'simple.pdf',
    )
    // Codificación inválida en filename*: se recurre a filename.
    expect(
      nombreDeContrato(
        'attachment; filename*=UTF-8\'\'%E0%A4%A; filename="respaldo.pdf"',
      ),
    ).toBe('respaldo.pdf')
    expect(nombreDeContrato('attachment')).toBe(CONTRATO_NOMBRE_POR_DEFECTO)
  })
})

describe('solicitudes', () => {
  it('da de alta, registra asistido y pone en espera', async () => {
    await createRequest({ title: 'Sin red' } as unknown as Parameters<
      typeof createRequest
    >[0])
    expect(ultimaPeticion()).toEqual({
      ruta: '/solicitudes',
      metodo: 'POST',
      cuerpo: { title: 'Sin red' },
    })

    await createAssistedRequest({ title: 'Sin red' } as unknown as Parameters<
      typeof createAssistedRequest
    >[0])
    expect(ultimaPeticion()).toMatchObject({
      ruta: '/solicitudes/asistido',
      metodo: 'POST',
    })

    await putRequestOnHold(
      'req-1',
      'waiting_requester' as unknown as Parameters<typeof putRequestOnHold>[1],
      'Falta el número de serie',
    )
    expect(ultimaPeticion()).toEqual({
      ruta: '/solicitudes/req-1/espera',
      metodo: 'POST',
      cuerpo: {
        reason: 'waiting_requester',
        detail: 'Falta el número de serie',
      },
    })
  })

  it('el listado sin filtros pide /solicitudes', async () => {
    await listRequests()
    expect(ultimaPeticion().ruta).toBe('/solicitudes')
  })

  it('el listado recorta la búsqueda y agrega cada filtro dado', async () => {
    await listRequests({
      q: '  impresora ',
      status: 'registered',
      priority: 'P4',
      limit: 20,
      offset: 40,
    })
    expect(ultimaPeticion().ruta).toBe(
      '/solicitudes?q=impresora&status=registered&priority=P4&limit=20&offset=40',
    )
  })

  it('una búsqueda de solo espacios no se envía', async () => {
    await listRequests({ q: '   ', status: '', priority: '' })
    expect(ultimaPeticion().ruta).toBe('/solicitudes')
  })
})

describe('usuarios', () => {
  it('lista, crea, edita y desactiva usuarios', async () => {
    await getUsers()
    expect(ultimaPeticion()).toMatchObject({ ruta: '/usuarios', metodo: 'GET' })

    await createUser({ email: 'ana@sigpi.mx' } as unknown as Parameters<
      typeof createUser
    >[0])
    expect(ultimaPeticion()).toEqual({
      ruta: '/usuarios',
      metodo: 'POST',
      cuerpo: { email: 'ana@sigpi.mx' },
    })

    await updateUser('u-1', { full_name: 'Ana' } as unknown as Parameters<
      typeof updateUser
    >[1])
    expect(ultimaPeticion()).toEqual({
      ruta: '/usuarios/u-1',
      metodo: 'PATCH',
      cuerpo: { full_name: 'Ana' },
    })

    await deactivateUser('u-1')
    expect(ultimaPeticion()).toMatchObject({
      ruta: '/usuarios/u-1',
      metodo: 'DELETE',
    })
  })
})
