import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError, apiFetch } from '@/api/client'
import type { RequestStatus } from '@/api/seguimiento'
import { ReanudarButton } from './ReanudarButton'

vi.mock('@/api/client', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/api/client')>()),
  apiFetch: vi.fn(),
}))

const apiFetchMock = vi.mocked(apiFetch)
const REQUEST_ID = '11111111-1111-4111-8111-111111111111'

function renderizar(status: RequestStatus = 'waiting') {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  })
  const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries')
  render(
    <QueryClientProvider client={queryClient}>
      <ReanudarButton request={{ id: REQUEST_ID, folio: 'SIG-0001', status }} />
    </QueryClientProvider>,
  )
  return { invalidateSpy }
}

beforeEach(() => {
  apiFetchMock.mockReset()
})

describe('ReanudarButton', () => {
  it.each<RequestStatus>(['assigned', 'in_progress', 'resolved', 'closed'])(
    'no aparece con estatus %s',
    (status) => {
      renderizar(status)

      expect(
        screen.queryByRole('button', { name: 'Reanudar' }),
      ).not.toBeInTheDocument()
    },
  )

  it('pide confirmación y cancelar no hace la petición', async () => {
    const user = userEvent.setup()
    renderizar()

    await user.click(screen.getByRole('button', { name: 'Reanudar' }))
    const dialogo = screen.getByRole('dialog', { name: 'Reanudar atención' })
    expect(dialogo).toHaveAttribute('aria-modal', 'true')
    expect(
      screen.getByText(
        '¿Reanudar la atención? El reloj del SLA vuelve a correr.',
      ),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(apiFetchMock).not.toHaveBeenCalled()
  })

  it('al aceptar hace POST /solicitudes/{id}/reanudar y recarga lista y detalle', async () => {
    apiFetchMock.mockResolvedValue({ id: REQUEST_ID, status: 'in_progress' })
    const user = userEvent.setup()
    const { invalidateSpy } = renderizar()

    await user.click(screen.getByRole('button', { name: 'Reanudar' }))
    await user.click(screen.getByRole('button', { name: 'Sí, reanudar' }))

    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    )
    expect(apiFetchMock).toHaveBeenCalledWith(
      `/solicitudes/${REQUEST_ID}/reanudar`,
      { method: 'POST' },
    )
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: ['solicitudes', REQUEST_ID],
    })
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: ['solicitudes', 'lista'],
    })
  })

  it('muestra un 409 con ErrorAlert y deja el diálogo abierto', async () => {
    apiFetchMock.mockRejectedValue(
      new ApiError(409, 'La solicitud no está en espera.'),
    )
    const user = userEvent.setup()
    renderizar()

    await user.click(screen.getByRole('button', { name: 'Reanudar' }))
    await user.click(screen.getByRole('button', { name: 'Sí, reanudar' }))

    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })
})
