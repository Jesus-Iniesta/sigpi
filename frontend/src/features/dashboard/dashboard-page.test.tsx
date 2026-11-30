import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  getActividadPanel,
  getResumenPanel,
  type EventoActividad,
  type ResumenPanel,
} from '@/api/panel'
import { DashboardPage } from './dashboard-page'

const sesion = vi.hoisted(() => ({ roles: ['service_manager'] as string[] }))

vi.mock('@/features/auth/auth-context', () => ({
  useAuth: () => ({
    user: {
      id: 'usuario-1',
      full_name: 'Persona de prueba',
      email: 'persona@example.test',
      roles: sesion.roles,
    },
  }),
}))

vi.mock('@/api/health', () => ({
  getHealth: vi.fn().mockResolvedValue({ status: 'ok', service: 'SIGPI' }),
}))

vi.mock('@/api/panel', () => ({
  getResumenPanel: vi.fn(),
  getActividadPanel: vi.fn(),
}))

const getResumenPanelMock = vi.mocked(getResumenPanel)
const getActividadPanelMock = vi.mocked(getActividadPanel)

const hace = (minutos: number) =>
  new Date(Date.now() - minutos * 60_000).toISOString()

const eventos: EventoActividad[] = [
  {
    id: 'log-2',
    solicitud_id: 'sol-2',
    folio: 'SIGPI-2026-0002',
    titulo: 'Proyector sin imagen',
    accion: 'Atención iniciada',
    estatus_nuevo: 'in_progress',
    autor: 'Luis Pérez',
    fecha: hace(5),
  },
  {
    id: 'log-1',
    solicitud_id: 'sol-1',
    folio: 'SIGPI-2026-0001',
    titulo: 'Sin acceso a la red',
    accion: 'Solicitud registrada en el portal',
    estatus_nuevo: null,
    autor: null,
    fecha: hace(120),
  },
]

const resumen: ResumenPanel = {
  mes: '2026-11-01',
  activas: 12,
  sin_asignar: 3,
  en_seguimiento: 9,
  requieren_atencion: 1,
  resueltas_mes: 20,
  resueltas_mes_con_sla: 16,
  resueltas_mes_en_tiempo: 14,
  cumplimiento_sla_mes: 87.5,
}

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

function tarjeta(titulo: string) {
  return within(screen.getByText(titulo).closest('article') as HTMLElement)
}

describe('DashboardPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    sesion.roles = ['service_manager']
    getResumenPanelMock.mockResolvedValue(resumen)
    getActividadPanelMock.mockResolvedValue(eventos)
  })

  it('muestra las cifras reales del resumen', async () => {
    renderPage()

    expect(
      await tarjeta('Solicitudes activas').findByText('12'),
    ).toBeInTheDocument()
    expect(
      tarjeta('Solicitudes activas').getByText('3 pendientes de asignar'),
    ).toBeInTheDocument()
    expect(tarjeta('En seguimiento').getByText('9')).toBeInTheDocument()
    expect(
      tarjeta('En seguimiento').getByText('1 requiere atención por SLA'),
    ).toBeInTheDocument()
    expect(tarjeta('Resueltas este mes').getByText('20')).toBeInTheDocument()
    expect(
      tarjeta('Resueltas este mes').getByText('87.5% dentro del SLA'),
    ).toBeInTheDocument()
    expect(screen.queryByText(/datos de ejemplo/)).not.toBeInTheDocument()
  })

  it('no inventa un porcentaje si no hay acuerdos que medir', async () => {
    getResumenPanelMock.mockResolvedValue({
      ...resumen,
      sin_asignar: 0,
      requieren_atencion: 0,
      cumplimiento_sla_mes: null,
    })
    renderPage()

    expect(
      await screen.findByText('Sin acuerdos de SLA que medir'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Todas tienen técnico asignado'),
    ).toBeInTheDocument()
    expect(screen.getByText('Ninguna en riesgo de SLA')).toBeInTheDocument()
  })

  it('avisa si no se pudieron cargar las cifras', async () => {
    getResumenPanelMock.mockRejectedValue(new Error('caído'))
    renderPage()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudieron cargar las cifras del panel.',
    )
    expect(tarjeta('Solicitudes activas').getByText('—')).toBeInTheDocument()
  })

  it('muestra la actividad real, enlazada a cada solicitud', async () => {
    renderPage()

    const enlaces = await screen.findAllByRole('link')
    expect(enlaces.map((a) => a.getAttribute('href'))).toEqual([
      '/solicitudes/sol-2',
      '/solicitudes/sol-1',
    ])
    const reciente = within(enlaces[0])
    expect(
      reciente.getByText('Atención iniciada · SIGPI-2026-0002'),
    ).toBeInTheDocument()
    expect(reciente.getByText('hace 5 minutos')).toBeInTheDocument()
    expect(reciente.getByText(/Luis Pérez/)).toBeInTheDocument()
    expect(reciente.getByText('En proceso')).toBeInTheDocument()
    // Sin autor ni cambio de estatus: lo firma el sistema y no muestra etiqueta.
    const anterior = within(enlaces[1])
    expect(anterior.getByText(/Sistema SIGPI/)).toBeInTheDocument()
    expect(anterior.getByText('hace 2 horas')).toBeInTheDocument()
    expect(
      screen.queryByText(/mantenimiento actualizada/),
    ).not.toBeInTheDocument()
  })

  it('indica cuando aún no hay actividad', async () => {
    getActividadPanelMock.mockResolvedValue([])
    renderPage()

    expect(
      await screen.findByText('Todavía no hay actividad que mostrar.'),
    ).toBeInTheDocument()
  })

  it('avisa si no se pudo cargar la actividad', async () => {
    getActividadPanelMock.mockRejectedValue(new Error('caído'))
    renderPage()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudo cargar la actividad reciente.',
    )
  })

  it('no consulta el resumen para el solicitante', () => {
    sesion.roles = ['requester']
    renderPage()

    expect(screen.queryByText('Solicitudes activas')).not.toBeInTheDocument()
    expect(getResumenPanelMock).not.toHaveBeenCalled()
    expect(getActividadPanelMock).not.toHaveBeenCalled()
  })
})
