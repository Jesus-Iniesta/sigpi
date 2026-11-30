import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createUser, getUsers, type User } from '@/api/usuarios'
import { UsersPage } from './users-page'

vi.mock('@/api/usuarios', () => ({
  getUsers: vi.fn(),
  createUser: vi.fn(),
  updateUser: vi.fn(),
  deactivateUser: vi.fn(),
}))

const getUsersMock = vi.mocked(getUsers)
const createUserMock = vi.mocked(createUser)

const ana: User = {
  id: '11111111-1111-1111-1111-111111111111',
  institutional_id: 'uaem2026001',
  full_name: 'Ana Martínez Soto',
  email: 'amartinez@uaemex.mx',
  user_type: 'student',
  support_level: null,
  is_active: true,
  max_load: null,
  roles: ['requester'],
  created_at: '2026-10-01T12:00:00Z',
  updated_at: '2026-10-01T12:00:00Z',
}

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <UsersPage />
    </QueryClientProvider>,
  )
}

async function abrirFormularioDeAlta() {
  const user = userEvent.setup()
  await user.click(screen.getByRole('button', { name: /nuevo usuario/i }))
  return user
}

async function escribirDatosBasicos(
  user: ReturnType<typeof userEvent.setup>,
  { nombre = 'Rosa Elena Vázquez Mora', correo = 'rvazquez@uaemex.mx' } = {},
) {
  await user.type(
    screen.getByPlaceholderText('Ej. Rosa Elena Vázquez Mora'),
    nombre,
  )
  await user.type(screen.getByPlaceholderText('usuario@uaemex.mx'), correo)
}

async function escribirContrasena(
  user: ReturnType<typeof userEvent.setup>,
  valor = 'Prueba1234',
) {
  await user.type(screen.getByPlaceholderText('Mínimo 8 caracteres'), valor)
}

describe('UsersPage: alta de cuentas (S2-06, S5-27, HU-10.1)', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('muestra las cuentas que devuelve la API', async () => {
    getUsersMock.mockResolvedValue([ana])

    renderPage()

    expect(await screen.findByText('Ana Martínez Soto')).toBeInTheDocument()
    expect(screen.getByText(/uaem2026001/)).toBeInTheDocument()
    expect(screen.getByText('Solicitante')).toBeInTheDocument()
  })

  it('muestra el estado vacío cuando no hay cuentas registradas', async () => {
    getUsersMock.mockResolvedValue([])

    renderPage()

    expect(
      await screen.findByText('No hay usuarios que mostrar'),
    ).toBeInTheDocument()
  })

  it('alta válida sin cuenta institucional: envía los datos capturados, cierra el formulario y recarga la lista', async () => {
    getUsersMock.mockResolvedValueOnce([]).mockResolvedValue([ana])
    createUserMock.mockResolvedValue(ana)
    renderPage()
    await screen.findByText('No hay usuarios que mostrar')

    const user = await abrirFormularioDeAlta()
    expect(
      screen.queryByText(/directorio institucional/i),
    ).not.toBeInTheDocument()
    await escribirDatosBasicos(user, {
      nombre: '  Rosa Elena Vázquez Mora ',
      correo: 'RVazquez@UAEMEX.mx',
    })
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Tipo de usuario' }),
      'student',
    )
    await escribirContrasena(user)
    await user.click(screen.getByRole('button', { name: 'Guardar' }))

    await waitFor(() => expect(createUserMock).toHaveBeenCalledTimes(1))
    expect(createUserMock.mock.calls[0][0]).toEqual({
      full_name: 'Rosa Elena Vázquez Mora',
      email: 'rvazquez@uaemex.mx',
      user_type: 'student',
      password: 'Prueba1234',
      role: 'requester',
      max_load: null,
    })
    expect(await screen.findByText('Ana Martínez Soto')).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: 'Nuevo usuario' }),
    ).not.toBeInTheDocument()
  })

  it('alta válida: envía la carga máxima como número', async () => {
    getUsersMock.mockResolvedValue([])
    createUserMock.mockResolvedValue(ana)
    renderPage()
    await screen.findByText('No hay usuarios que mostrar')

    const user = await abrirFormularioDeAlta()
    await escribirDatosBasicos(user)
    await user.type(screen.getByPlaceholderText('Sin límite'), '5')
    await escribirContrasena(user)
    await user.click(screen.getByRole('button', { name: 'Guardar' }))

    await waitFor(() => expect(createUserMock).toHaveBeenCalledTimes(1))
    expect(createUserMock.mock.calls[0][0]).toMatchObject({ max_load: 5 })
  })

  it('correo ya registrado: muestra el mensaje del backend y conserva el formulario', async () => {
    getUsersMock.mockResolvedValue([])
    createUserMock.mockRejectedValue(
      new Error('Ya existe una cuenta con el correo rvazquez@uaemex.mx.'),
    )
    renderPage()
    await screen.findByText('No hay usuarios que mostrar')

    const user = await abrirFormularioDeAlta()
    await escribirDatosBasicos(user)
    await escribirContrasena(user)
    await user.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(
      await screen.findByText(/Ya existe una cuenta con el correo/),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Nuevo usuario' }),
    ).toBeInTheDocument()
    expect(getUsersMock).toHaveBeenCalledTimes(1)
  })

  it('un correo no institucional no envía el alta y explica el motivo', async () => {
    getUsersMock.mockResolvedValue([])
    renderPage()
    await screen.findByText('No hay usuarios que mostrar')

    const user = await abrirFormularioDeAlta()
    await escribirDatosBasicos(user, { correo: 'rosa@gmail.com' })
    await escribirContrasena(user)
    await user.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(
      await screen.findByText(
        'El correo debe ser institucional (@uaemex.mx o @alumno.uaemex.mx).',
      ),
    ).toBeInTheDocument()
    expect(createUserMock).not.toHaveBeenCalled()
  })

  it('el formulario de alta pide la contraseña', async () => {
    getUsersMock.mockResolvedValue([])
    renderPage()
    await screen.findByText('No hay usuarios que mostrar')

    await abrirFormularioDeAlta()

    expect(screen.getByPlaceholderText('Mínimo 8 caracteres')).toHaveAttribute(
      'type',
      'password',
    )
  })

  it('una contraseña de menos de 8 caracteres no envía el alta', async () => {
    getUsersMock.mockResolvedValue([])
    renderPage()
    await screen.findByText('No hay usuarios que mostrar')

    const user = await abrirFormularioDeAlta()
    await escribirDatosBasicos(user)
    await escribirContrasena(user, 'corta')
    await user.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(createUserMock).not.toHaveBeenCalled()
  })
})
