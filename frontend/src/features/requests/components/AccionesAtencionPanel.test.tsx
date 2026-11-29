import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render as rtlRender, screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { RequestDetail } from '@/api/seguimiento'
import { AccionesAtencionPanel } from './AccionesAtencionPanel'

const authState = vi.hoisted(() => ({ roles: ['support_agent'] as string[] }))
vi.mock('@/features/auth/auth-context', () => ({
  useAuth: () => ({
    user: { id: 'usuario-1', full_name: 'Persona', roles: authState.roles },
    isLoading: false,
    isAuthenticated: true,
    login: vi.fn(),
    logout: vi.fn(),
  }),
}))

const REQUEST = {
  id: '11111111-1111-4111-8111-111111111111',
  status: 'assigned',
} as RequestDetail

// Las acciones usan React Query, así que el panel necesita su proveedor.
function render(ui: ReactElement) {
  return rtlRender(
    <QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider>,
  )
}

beforeEach(() => {
  authState.roles = ['support_agent']
})

describe('AccionesAtencionPanel', () => {
  it('se muestra a un técnico como sección «Atención»', () => {
    render(<AccionesAtencionPanel request={REQUEST} />)

    expect(screen.getByRole('region', { name: 'Atención' })).toBeInTheDocument()
  })

  it('monta el botón «Iniciar atención» si la solicitud está asignada', () => {
    render(<AccionesAtencionPanel request={REQUEST} />)

    expect(
      screen.getByRole('button', { name: 'Iniciar atención' }),
    ).toBeInTheDocument()
  })

  it.each(['administrator', 'service_manager'])('se muestra a %s', (role) => {
    authState.roles = [role]
    render(<AccionesAtencionPanel request={REQUEST} />)

    expect(screen.getByRole('region', { name: 'Atención' })).toBeInTheDocument()
  })

  it('monta la acción Resolver', () => {
    render(<AccionesAtencionPanel request={REQUEST} />)

    expect(screen.getByRole('button', { name: 'Resolver' })).toBeInTheDocument()
  })

  it('no se muestra a un solicitante', () => {
    authState.roles = ['requester']
    render(<AccionesAtencionPanel request={REQUEST} />)

    expect(
      screen.queryByRole('region', { name: 'Atención' }),
    ).not.toBeInTheDocument()
  })

  it('monta la acción de diagnóstico', () => {
    render(<AccionesAtencionPanel request={REQUEST} />)

    expect(
      screen.getByRole('button', { name: 'Registrar diagnóstico' }),
    ).toBeInTheDocument()
  })

  it('muestra «Reanudar» solo con la solicitud «En espera»', () => {
    const { rerender } = render(
      <AccionesAtencionPanel request={{ ...REQUEST, status: 'waiting' }} />,
    )
    expect(screen.getByRole('button', { name: 'Reanudar' })).toBeInTheDocument()

    rerender(
      <QueryClientProvider client={new QueryClient()}>
        <AccionesAtencionPanel
          request={{ ...REQUEST, status: 'in_progress' }}
        />
      </QueryClientProvider>,
    )
    expect(
      screen.queryByRole('button', { name: 'Reanudar' }),
    ).not.toBeInTheDocument()
  })
})
