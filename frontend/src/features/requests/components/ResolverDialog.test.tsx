import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  getRequestDetail,
  getRequestLog,
  resolverSolicitud,
  type RequestDetail,
  type RequestStatus,
} from '@/api/seguimiento'
import { ApiError } from '@/api/client'
import { SolicitudDetallePage } from '@/features/requests/pages/SolicitudDetallePage'
import { ResolverDialog } from './ResolverDialog'

vi.mock('@/api/seguimiento', () => ({
  getRequestDetail: vi.fn(),
  getRequestLog: vi.fn(),
  resolverSolicitud: vi.fn(),
  // Las demás acciones del panel, que esta prueba no usa.
  iniciarAtencion: vi.fn(),
  registrarDiagnostico: vi.fn(),
  reanudarSolicitud: vi.fn(),
}))
vi.mock('@/features/auth/auth-context', () => ({
  useAuth: () => ({
    user: { id: 'tecnico-1', full_name: 'Técnico', roles: ['support_agent'] },
    isLoading: false,
    isAuthenticated: true,
    login: vi.fn(),
    logout: vi.fn(),
  }),
}))
// Paneles de asignación ajenos a esta prueba: hacen sus propias consultas.
vi.mock('@/features/requests/components/TecnicoAsignadoDesglose', () => ({
  TecnicoAsignadoDesglose: () => null,
}))
vi.mock('@/features/requests/components/AsignarTecnicoPanel', () => ({
  AsignarTecnicoPanel: () => null,
}))

const resolverMock = vi.mocked(resolverSolicitud)
const getRequestDetailMock = vi.mocked(getRequestDetail)
const getRequestLogMock = vi.mocked(getRequestLog)

const REQUEST_ID = '11111111-1111-4111-8111-111111111111'

function buildRequest(overrides: Partial<RequestDetail> = {}): RequestDetail {
  return {
    id: REQUEST_ID,
    requester_id: 'solicitante-1',
    requester_institutional_id: 'uaem-local-001',
    category_id: null,
    asset_id: null,
    service_level_version_id: null,
    related_request_id: null,
    folio: 'SIG-0007',
    title: 'No hay conexión a la red',
    description: 'El laboratorio perdió conectividad.',
    physical_location: 'Edificio A, laboratorio 2',
    channel: 'phone',
    status: 'in_progress',
    priority: 'P2',
    urgency: 2,
    impact: 3,
    classification_confidence: null,
    diagnosis: null,
    solution: null,
    resolution_minutes: null,
    first_response_at: '2026-10-17T10:00:00Z',
    resolved_at: null,
    closed_at: null,
    created_at: '2026-10-17T09:00:00Z',
    updated_at: '2026-10-17T10:00:00Z',
    proposed_category_id: null,
    proposed_category_name: null,
    model_version: null,
    ...overrides,
  }
}

function newQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
}

function renderDialog(request: RequestDetail = buildRequest()) {
  return render(
    <QueryClientProvider client={newQueryClient()}>
      <ResolverDialog request={request} />
    </QueryClientProvider>,
  )
}

const resolverButton = () => screen.getByRole('button', { name: 'Resolver' })
const submitButton = () =>
  screen.getByRole('button', { name: 'Resolver solicitud' })

async function openDialog(user: ReturnType<typeof userEvent.setup>) {
  await user.click(resolverButton())
  return screen.getByRole('dialog', { name: 'Resolver solicitud' })
}

beforeEach(() => {
  vi.resetAllMocks()
})

describe('ResolverDialog: resolver la solicitud (S5-18, HU-04.1)', () => {
  const ESTATUS: [RequestStatus, boolean][] = [
    ['registered', false],
    ['pending_verification', false],
    ['classified', false],
    ['pending_review', false],
    ['assigned', true],
    ['in_progress', true],
    ['waiting', false],
    ['escalated', false],
    ['resolved', false],
    ['closed', false],
    ['closed_unverified', false],
  ]

  it.each(ESTATUS)(
    'en «%s» el botón Resolver aparece: %s',
    (status, visible) => {
      renderDialog(buildRequest({ status }))

      const button = screen.queryByRole('button', { name: 'Resolver' })
      if (visible) expect(button).toBeInTheDocument()
      else expect(button).not.toBeInTheDocument()
    },
  )

  it('abre un diálogo modal con el folio', async () => {
    const user = userEvent.setup()
    renderDialog()

    const dialog = await openDialog(user)
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(within(dialog).getByText('Folio: SIG-0007')).toBeInTheDocument()
  })

  it('sin solución ni diagnóstico no envía y marca ambos campos', async () => {
    const user = userEvent.setup()
    renderDialog()
    await openDialog(user)

    await user.click(submitButton())

    expect(resolverMock).not.toHaveBeenCalled()
    expect(screen.getByLabelText('Solución aplicada')).toHaveAttribute(
      'aria-invalid',
      'true',
    )
    expect(screen.getByLabelText('Diagnóstico')).toHaveAttribute(
      'aria-invalid',
      'true',
    )
    expect(
      screen.getByText('Describe la solución aplicada.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Registra el diagnóstico.')).toBeInTheDocument()
  })

  it('con solución pero sin diagnóstico faltante no envía y marca el diagnóstico', async () => {
    const user = userEvent.setup()
    renderDialog()
    await openDialog(user)

    await user.type(screen.getByLabelText('Solución aplicada'), 'Cable nuevo')
    await user.type(screen.getByLabelText('Diagnóstico'), '   ')
    await user.click(submitButton())

    expect(resolverMock).not.toHaveBeenCalled()
    expect(screen.getByLabelText('Diagnóstico')).toHaveAttribute(
      'aria-invalid',
      'true',
    )
    expect(screen.getByLabelText('Solución aplicada')).not.toHaveAttribute(
      'aria-invalid',
    )
  })

  it('sin diagnóstico previo envía solución y diagnóstico', async () => {
    resolverMock.mockResolvedValue(buildRequest({ status: 'resolved' }))
    const user = userEvent.setup()
    renderDialog()
    await openDialog(user)

    await user.type(screen.getByLabelText('Diagnóstico'), 'Cable dañado')
    await user.type(screen.getByLabelText('Solución aplicada'), 'Cable nuevo')
    await user.click(submitButton())

    await waitFor(() =>
      expect(resolverMock).toHaveBeenCalledWith(
        REQUEST_ID,
        'Cable nuevo',
        'Cable dañado',
      ),
    )
  })

  it('con diagnóstico previo lo muestra de solo lectura y no lo envía', async () => {
    resolverMock.mockResolvedValue(buildRequest({ status: 'resolved' }))
    const user = userEvent.setup()
    renderDialog(buildRequest({ diagnosis: 'Fuente de poder quemada' }))
    const dialog = await openDialog(user)

    expect(
      within(dialog).getByText('Fuente de poder quemada'),
    ).toBeInTheDocument()
    expect(within(dialog).queryByLabelText('Diagnóstico')).toBeNull()

    await user.type(screen.getByLabelText('Solución aplicada'), 'Fuente nueva')
    await user.click(submitButton())

    await waitFor(() => expect(resolverMock).toHaveBeenCalledTimes(1))
    expect(resolverMock).toHaveBeenCalledWith(
      REQUEST_ID,
      'Fuente nueva',
      undefined,
    )
  })

  it('al resolver cierra el diálogo y muestra el aviso', async () => {
    resolverMock.mockResolvedValue(buildRequest({ status: 'resolved' }))
    const user = userEvent.setup()
    renderDialog(buildRequest({ diagnosis: 'Cable dañado' }))
    await openDialog(user)

    await user.type(screen.getByLabelText('Solución aplicada'), 'Cable nuevo')
    await user.click(submitButton())

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Solicitud resuelta. Se pidió al solicitante confirmar la solución.',
    )
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('mientras se envía deshabilita los botones', async () => {
    resolverMock.mockReturnValue(new Promise<RequestDetail>(() => {}))
    const user = userEvent.setup()
    renderDialog(buildRequest({ diagnosis: 'Cable dañado' }))
    await openDialog(user)

    await user.type(screen.getByLabelText('Solución aplicada'), 'Cable nuevo')
    await user.click(submitButton())

    expect(
      await screen.findByRole('button', { name: 'Resolviendo…' }),
    ).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled()
  })

  it('si el backend rechaza, muestra el error y mantiene el diálogo', async () => {
    resolverMock.mockRejectedValue(
      new Error('No tienes permiso para realizar esta acción.'),
    )
    const user = userEvent.setup()
    renderDialog(buildRequest({ diagnosis: 'Cable dañado' }))
    await openDialog(user)

    await user.type(screen.getByLabelText('Solución aplicada'), 'Cable nuevo')
    await user.click(submitButton())

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No tienes permiso',
    )
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('pinta bajo su campo los errores de validación del servidor', async () => {
    resolverMock.mockRejectedValue(
      new ApiError(422, 'Datos inválidos', {
        fieldErrors: { solution: 'Valor inválido' },
      }),
    )
    const user = userEvent.setup()
    renderDialog(buildRequest({ diagnosis: 'Cable dañado' }))
    await openDialog(user)

    await user.type(screen.getByLabelText('Solución aplicada'), 'x')
    await user.click(submitButton())

    await waitFor(() =>
      expect(screen.getByLabelText('Solución aplicada')).toHaveAttribute(
        'aria-invalid',
        'true',
      ),
    )
    expect(screen.getByText('Valor inválido')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it.each([
    [
      'Escape',
      (user: ReturnType<typeof userEvent.setup>) => user.keyboard('{Escape}'),
    ],
    [
      'Cancelar',
      (user: ReturnType<typeof userEvent.setup>) =>
        user.click(screen.getByRole('button', { name: 'Cancelar' })),
    ],
    [
      'Cerrar',
      (user: ReturnType<typeof userEvent.setup>) =>
        user.click(screen.getByRole('button', { name: 'Cerrar' })),
    ],
  ])('se cierra con %s sin enviar nada', async (_, cerrar) => {
    const user = userEvent.setup()
    renderDialog()
    await openDialog(user)
    await user.type(screen.getByLabelText('Solución aplicada'), 'Algo')

    await cerrar(user)

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(resolverMock).not.toHaveBeenCalled()
    expect(resolverButton()).toBeInTheDocument()
  })
})

describe('ResolverDialog en el detalle de la solicitud', () => {
  it('tras resolver, el detalle muestra «Resuelta», la solución y el tiempo efectivo', async () => {
    const resuelta = buildRequest({
      status: 'resolved',
      diagnosis: 'Cable de red dañado',
      solution: 'Se reemplazó el cable',
      resolution_minutes: 95,
      resolved_at: '2026-10-17T11:30:00Z',
    })
    getRequestDetailMock
      .mockResolvedValueOnce(buildRequest())
      .mockResolvedValue(resuelta)
    getRequestLogMock.mockResolvedValue([])
    resolverMock.mockResolvedValue(resuelta)

    const user = userEvent.setup()
    render(
      <QueryClientProvider client={newQueryClient()}>
        <MemoryRouter initialEntries={[`/solicitudes/${REQUEST_ID}`]}>
          <Routes>
            <Route path="/solicitudes/:id" element={<SolicitudDetallePage />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    )

    await user.click(await screen.findByRole('button', { name: 'Resolver' }))
    await user.type(screen.getByLabelText('Diagnóstico'), 'Cable de red dañado')
    await user.type(
      screen.getByLabelText('Solución aplicada'),
      'Se reemplazó el cable',
    )
    await user.click(submitButton())

    expect(await screen.findByText('1 h 35 min')).toBeInTheDocument()
    // «Resuelta» aparece como estado en el encabezado y como etiqueta del campo.
    expect(screen.getAllByText('Resuelta')).toHaveLength(2)
    const atencion = screen.getByRole('region', {
      name: 'Diagnóstico y solución',
    })
    expect(
      within(atencion).getByText('Se reemplazó el cable'),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Resolver' }),
    ).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Solicitud resuelta.')
  })
})
