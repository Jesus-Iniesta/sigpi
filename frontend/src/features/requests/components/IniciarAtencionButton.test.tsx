import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/api/client'
import {
  iniciarAtencion,
  type RequestDetail,
  type RequestStatus,
} from '@/api/seguimiento'
import { IniciarAtencionButton } from './IniciarAtencionButton'

vi.mock('@/api/seguimiento', () => ({ iniciarAtencion: vi.fn() }))

const iniciarMock = vi.mocked(iniciarAtencion)

const REQUEST_ID = '11111111-1111-4111-8111-111111111111'

function renderButton(status: RequestStatus = 'assigned') {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  })
  const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries')
  const request = { id: REQUEST_ID, status } as RequestDetail
  render(
    <QueryClientProvider client={queryClient}>
      <IniciarAtencionButton request={request} />
    </QueryClientProvider>,
  )
  return { invalidateSpy }
}

beforeEach(() => {
  iniciarMock.mockReset()
})

describe('IniciarAtencionButton', () => {
  it.each<[RequestStatus, boolean]>([
    ['registered', false],
    ['pending_verification', false],
    ['classified', false],
    ['pending_review', false],
    ['assigned', true],
    ['in_progress', false],
    ['waiting', false],
    ['escalated', false],
    ['resolved', false],
    ['closed', false],
    ['closed_unverified', false],
  ])('con estatus %s se muestra: %s', (status, visible) => {
    renderButton(status)

    const button = screen.queryByRole('button', { name: 'Iniciar atención' })
    if (visible) expect(button).toBeInTheDocument()
    else expect(button).not.toBeInTheDocument()
  })

  it('hace una sola petición aunque se pulse dos veces y dice «Iniciando…»', async () => {
    let resolver: (value: RequestDetail) => void = () => {}
    iniciarMock.mockReturnValue(
      new Promise<RequestDetail>((resolve) => {
        resolver = resolve
      }),
    )
    renderButton()

    const button = screen.getByRole('button', { name: 'Iniciar atención' })
    fireEvent.click(button)
    fireEvent.click(button)

    const enCurso = await screen.findByRole('button', { name: 'Iniciando…' })
    expect(enCurso).toBeDisabled()
    expect(iniciarMock).toHaveBeenCalledTimes(1)
    expect(iniciarMock).toHaveBeenCalledWith(REQUEST_ID, undefined)

    resolver({ id: REQUEST_ID, status: 'in_progress' } as RequestDetail)
    await screen.findByRole('button', { name: 'Iniciar atención' })
  })

  it('al terminar bien vuelve a pedir el detalle y la bitácora', async () => {
    iniciarMock.mockResolvedValue({
      id: REQUEST_ID,
      status: 'in_progress',
    } as RequestDetail)
    const { invalidateSpy } = renderButton()

    await userEvent.click(
      screen.getByRole('button', { name: 'Iniciar atención' }),
    )

    // La llave ['solicitudes', id] también abarca ['solicitudes', id, 'bitacora'].
    await waitFor(() =>
      expect(invalidateSpy).toHaveBeenCalledWith({
        queryKey: ['solicitudes', REQUEST_ID],
      }),
    )
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('un 409 muestra el mensaje del backend y deja reintentar', async () => {
    iniciarMock.mockRejectedValue(
      new ApiError(409, 'Otro técnico ya inició la atención.', {
        code: 'conflict',
      }),
    )
    const { invalidateSpy } = renderButton()

    await userEvent.click(
      screen.getByRole('button', { name: 'Iniciar atención' }),
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Otro técnico ya inició la atención.',
    )
    expect(
      screen.getByRole('button', { name: 'Iniciar atención' }),
    ).toBeEnabled()
    expect(invalidateSpy).not.toHaveBeenCalled()
  })
})
