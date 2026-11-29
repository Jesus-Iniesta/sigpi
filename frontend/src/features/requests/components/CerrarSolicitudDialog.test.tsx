import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiFetch } from '@/api/client'
import type { RequestDetail, RequestStatus } from '@/api/seguimiento'
import { statusLabel } from '@/features/requests/request-labels'
import { useSolicitudDetalle } from '@/features/requests/use-solicitud-detalle'
import { CerrarSolicitudAccion } from './CerrarSolicitudDialog'

vi.mock('@/api/client', () => ({ apiFetch: vi.fn() }))

const apiFetchMock = vi.mocked(apiFetch)

const REQUEST_ID = '11111111-1111-4111-8111-111111111111'
const CONFIRMAR_URL = `/solicitudes/${REQUEST_ID}/confirmar`

function buildRequest(status: RequestStatus): RequestDetail {
  return { id: REQUEST_ID, folio: 'SIG-0007', status } as RequestDetail
}

function renderWithClient(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>,
  )
}

/** Cuerpo JSON enviado a `/confirmar`, o `undefined` si no se envió. */
function confirmBody(): unknown {
  const call = apiFetchMock.mock.calls.find(([url]) => url === CONFIRMAR_URL)
  return call ? JSON.parse(String(call[1]?.body)) : undefined
}

async function openDialog() {
  const user = userEvent.setup()
  await user.click(screen.getByRole('button', { name: 'Cerrar solicitud' }))
  return user
}

beforeEach(() => {
  apiFetchMock.mockReset()
  apiFetchMock.mockResolvedValue(buildRequest('closed'))
})

describe('CerrarSolicitudAccion (S5-20, HU-04.1)', () => {
  it.each<[RequestStatus, boolean]>([
    ['registered', false],
    ['pending_verification', false],
    ['classified', false],
    ['pending_review', false],
    ['assigned', false],
    ['in_progress', false],
    ['waiting', false],
    ['escalated', false],
    ['resolved', true],
    ['closed', false],
    ['closed_unverified', false],
  ])('con estatus %s, el botón aparece: %s', (status, visible) => {
    renderWithClient(<CerrarSolicitudAccion request={buildRequest(status)} />)

    const button = screen.queryByRole('button', { name: 'Cerrar solicitud' })
    if (visible) expect(button).toBeInTheDocument()
    else expect(button).not.toBeInTheDocument()
  })

  it('abre un diálogo modal con la explicación y el contador', async () => {
    renderWithClient(
      <CerrarSolicitudAccion request={buildRequest('resolved')} />,
    )
    await openDialog()

    const dialog = screen.getByRole('dialog', { name: 'Cerrar solicitud' })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(
      screen.getByText(
        'Usa esta opción cuando el solicitante confirmó la solución por otro medio.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByText('0/500')).toBeInTheDocument()
  })

  it('sin notas envía un cuerpo vacío', async () => {
    renderWithClient(
      <CerrarSolicitudAccion request={buildRequest('resolved')} />,
    )
    const user = await openDialog()
    await user.click(screen.getByRole('button', { name: 'Confirmar cierre' }))

    await waitFor(() => expect(confirmBody()).toEqual({}))
    expect(apiFetchMock).toHaveBeenCalledWith(
      CONFIRMAR_URL,
      expect.objectContaining({ method: 'POST' }),
    )
  })

  it('con notas las envía', async () => {
    renderWithClient(
      <CerrarSolicitudAccion request={buildRequest('resolved')} />,
    )
    const user = await openDialog()
    await user.type(
      screen.getByLabelText('Notas (opcional)'),
      'Confirmó por teléfono',
    )
    expect(screen.getByText('21/500')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Confirmar cierre' }))

    await waitFor(() =>
      expect(confirmBody()).toEqual({ notes: 'Confirmó por teléfono' }),
    )
  })

  it('con más de 500 caracteres no envía nada', async () => {
    renderWithClient(
      <CerrarSolicitudAccion request={buildRequest('resolved')} />,
    )
    const user = await openDialog()
    const textarea = screen.getByLabelText('Notas (opcional)')
    await user.click(textarea)
    await user.paste('a'.repeat(501))

    expect(screen.getByText('501/500')).toBeInTheDocument()
    expect(textarea).toHaveAttribute('aria-invalid', 'true')
    const submit = screen.getByRole('button', { name: 'Confirmar cierre' })
    expect(submit).toBeDisabled()
    await user.type(textarea, '{Enter}')
    expect(apiFetchMock).not.toHaveBeenCalled()
  })

  it('muestra el error del servidor y mantiene el diálogo abierto', async () => {
    apiFetchMock.mockRejectedValue(new Error('No se pudo cerrar la solicitud'))
    renderWithClient(
      <CerrarSolicitudAccion request={buildRequest('resolved')} />,
    )
    const user = await openDialog()
    await user.click(screen.getByRole('button', { name: 'Confirmar cierre' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudo cerrar la solicitud',
    )
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('al cancelar cierra el diálogo sin enviar nada', async () => {
    renderWithClient(
      <CerrarSolicitudAccion request={buildRequest('resolved')} />,
    )
    const user = await openDialog()
    await user.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(apiFetchMock).not.toHaveBeenCalled()
  })
})

/** Detalle mínimo: estatus, entradas de bitácora y la acción de cierre. */
function DetalleConCierre() {
  const { detalle, bitacora } = useSolicitudDetalle(REQUEST_ID)
  if (!detalle.data) return null
  return (
    <>
      <p data-testid="estatus">{statusLabel(detalle.data.status)}</p>
      <p data-testid="bitacora">{bitacora.data?.length ?? 0} entradas</p>
      <CerrarSolicitudAccion request={detalle.data} />
    </>
  )
}

describe('CerrarSolicitudAccion dentro del detalle', () => {
  it('tras cerrar, el detalle muestra «Cerrada» y la bitácora se recarga', async () => {
    let cerrada = false
    apiFetchMock.mockImplementation(async (url: string) => {
      if (url === CONFIRMAR_URL) {
        cerrada = true
        return buildRequest('closed')
      }
      if (url.endsWith('/bitacora')) return cerrada ? [{}, {}] : [{}]
      return buildRequest(cerrada ? 'closed' : 'resolved')
    })
    renderWithClient(<DetalleConCierre />)

    expect(await screen.findByTestId('estatus')).toHaveTextContent('Resuelta')
    await waitFor(() =>
      expect(screen.getByTestId('bitacora')).toHaveTextContent('1 entradas'),
    )

    const user = await openDialog()
    await user.click(screen.getByRole('button', { name: 'Confirmar cierre' }))

    await waitFor(() =>
      expect(screen.getByTestId('estatus')).toHaveTextContent('Cerrada'),
    )
    expect(screen.getByTestId('bitacora')).toHaveTextContent('2 entradas')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Cerrar solicitud' }),
    ).not.toBeInTheDocument()
  })
})
