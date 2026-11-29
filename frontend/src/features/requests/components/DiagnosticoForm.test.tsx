import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/api/client'
import {
  registrarDiagnostico,
  type RequestDetail,
  type RequestStatus,
} from '@/api/seguimiento'
import { DiagnosticoForm } from './DiagnosticoForm'

vi.mock('@/api/seguimiento', () => ({
  registrarDiagnostico: vi.fn(),
}))

const registrarMock = vi.mocked(registrarDiagnostico)

const REQUEST_ID = '11111111-1111-4111-8111-111111111111'

function renderForm(
  status: RequestStatus = 'in_progress',
  diagnosis: string | null = null,
) {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  })
  const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries')
  const request = { id: REQUEST_ID, status, diagnosis } as RequestDetail
  render(
    <QueryClientProvider client={queryClient}>
      <DiagnosticoForm request={request} />
    </QueryClientProvider>,
  )
  return { invalidateSpy }
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('DiagnosticoForm', () => {
  it.each<[RequestStatus, boolean]>([
    ['registered', false],
    ['pending_verification', false],
    ['classified', false],
    ['pending_review', false],
    ['assigned', true],
    ['in_progress', true],
    ['waiting', true],
    ['escalated', false],
    ['resolved', false],
    ['closed', false],
    ['closed_unverified', false],
  ])('con estatus %s se muestra: %s', (status, visible) => {
    renderForm(status)

    const boton = screen.queryByRole('button', {
      name: 'Registrar diagnóstico',
    })
    if (visible) expect(boton).toBeInTheDocument()
    else expect(boton).not.toBeInTheDocument()
  })

  it('ofrece editar y precarga el diagnóstico actual', async () => {
    const user = userEvent.setup()
    renderForm('in_progress', 'Cable dañado')

    await user.click(screen.getByRole('button', { name: 'Editar diagnóstico' }))

    expect(screen.getByLabelText('Diagnóstico')).toHaveValue('Cable dañado')
  })

  it('no envía un diagnóstico vacío y muestra la validación', async () => {
    const user = userEvent.setup()
    renderForm()

    await user.click(
      screen.getByRole('button', { name: 'Registrar diagnóstico' }),
    )
    await user.type(screen.getByLabelText('Diagnóstico'), '   ')
    await user.click(
      screen.getByRole('button', { name: 'Guardar diagnóstico' }),
    )

    expect(screen.getByText('Escribe el diagnóstico.')).toBeInTheDocument()
    expect(registrarMock).not.toHaveBeenCalled()
  })

  it('envía el texto recortado, cierra el formulario y refresca el detalle', async () => {
    registrarMock.mockResolvedValue({ id: REQUEST_ID } as RequestDetail)
    const user = userEvent.setup()
    const { invalidateSpy } = renderForm()

    await user.click(
      screen.getByRole('button', { name: 'Registrar diagnóstico' }),
    )
    await user.type(screen.getByLabelText('Diagnóstico'), '  Disco dañado  ')
    await user.click(
      screen.getByRole('button', { name: 'Guardar diagnóstico' }),
    )

    await waitFor(() =>
      expect(screen.queryByLabelText('Diagnóstico')).not.toBeInTheDocument(),
    )
    expect(registrarMock).toHaveBeenCalledWith(REQUEST_ID, 'Disco dañado')
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: ['solicitudes', REQUEST_ID],
    })
  })

  it('muestra el error del backend sin perder el texto', async () => {
    registrarMock.mockRejectedValue(
      new ApiError(409, 'La solicitud no admite diagnóstico.', {
        code: 'invalid_transition',
      }),
    )
    const user = userEvent.setup()
    renderForm()

    await user.click(
      screen.getByRole('button', { name: 'Registrar diagnóstico' }),
    )
    await user.type(screen.getByLabelText('Diagnóstico'), 'Disco dañado')
    await user.click(
      screen.getByRole('button', { name: 'Guardar diagnóstico' }),
    )

    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.getByLabelText('Diagnóstico')).toHaveValue('Disco dañado')
  })

  it('cancelar cierra el formulario sin enviar', async () => {
    const user = userEvent.setup()
    renderForm()

    await user.click(
      screen.getByRole('button', { name: 'Registrar diagnóstico' }),
    )
    await user.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(screen.queryByLabelText('Diagnóstico')).not.toBeInTheDocument()
    expect(registrarMock).not.toHaveBeenCalled()
  })
})
