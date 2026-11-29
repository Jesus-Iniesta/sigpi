import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { RequestDetail, RequestLogEntry } from '@/api/seguimiento'
import { putRequestOnHold } from '@/api/solicitudes'
import {
  crearBackendAtencionSimulado,
  type BackendAtencionSimulado,
} from '@/test/backend-atencion-simulado'
import { SolicitudDetallePage } from './SolicitudDetallePage'

/*
 * Prueba de aceptación de la atención en la interfaz (S5-26, HU-04.1 y HU-04.2):
 * recorre la pantalla de detalle como lo haría el técnico, de «Asignada» a
 * «Cerrada», contra un backend simulado con estado.
 */

const TECNICO_ID = '3f0c9a52-6d1e-4b7a-9c2f-8e5d1a7b4c60'
const SOLICITANTE_ID = '7b2e4d19-0a6c-4f83-b5d7-2c9e1f0a8b34'
const REQUEST_ID = 'c4a1e8f2-5b3d-4c97-a0e6-9d2f7b1c3e58'

type UsuarioSimulado = { id: string; full_name: string; roles: string[] }

let usuario: UsuarioSimulado

vi.mock('@/features/auth/auth-context', () => ({
  useAuth: () => ({
    user: usuario,
    isLoading: false,
    isAuthenticated: true,
    login: vi.fn(),
    logout: vi.fn(),
  }),
}))

const TECNICO: UsuarioSimulado = {
  id: TECNICO_ID,
  full_name: 'Técnica de soporte',
  roles: ['support_agent'],
}

const SOLICITANTE: UsuarioSimulado = {
  id: SOLICITANTE_ID,
  full_name: 'Persona solicitante',
  roles: ['requester'],
}

// Forma de `RequestRead` tal como la devuelve `GET /solicitudes/{id}`.
const SOLICITUD_ASIGNADA: RequestDetail = {
  id: REQUEST_ID,
  requester_id: SOLICITANTE_ID,
  requester_institutional_id: 'uaem-local-014',
  category_id: '0d6b2f8e-1c4a-4e59-9b37-6a2d8c0f5e11',
  asset_id: null,
  service_level_version_id: '5e9a1c3b-7d2f-4a86-b0c4-1f8e6d2a9b73',
  related_request_id: null,
  folio: 'SIG-2026-000123',
  title: 'El proyector del aula 12 no enciende',
  description: 'Al conectar la laptop el proyector no da imagen.',
  physical_location: 'Edificio B, aula 12',
  channel: 'portal',
  status: 'assigned',
  priority: 'P3',
  urgency: 2,
  impact: 2,
  classification_confidence: 0.91,
  diagnosis: null,
  solution: null,
  resolution_minutes: null,
  first_response_at: null,
  resolved_at: null,
  closed_at: null,
  created_at: '2026-11-20T15:00:00Z',
  updated_at: '2026-11-20T15:05:00Z',
  proposed_category_id: '0d6b2f8e-1c4a-4e59-9b37-6a2d8c0f5e11',
  proposed_category_name: 'Equipo audiovisual',
  model_version: 'clasificador-v3',
}

// Forma de `RequestLogRead` tal como la devuelve `GET /solicitudes/{id}/bitacora`.
const BITACORA_INICIAL: RequestLogEntry[] = [
  {
    id: 'a1f3c5e7-0b2d-4f68-9a1c-3e5f7b9d1a20',
    request_id: REQUEST_ID,
    author_id: SOLICITANTE_ID,
    previous_status: null,
    new_status: 'registered',
    action: 'Solicitud registrada',
    notes: null,
    created_at: '2026-11-20T15:00:00Z',
  },
  {
    id: 'b2e4d6f8-1c3e-4a79-8b2d-4f6a8c0e2b31',
    request_id: REQUEST_ID,
    author_id: SOLICITANTE_ID,
    previous_status: 'registered',
    new_status: 'assigned',
    action: 'Técnico asignado',
    notes: null,
    created_at: '2026-11-20T15:05:00Z',
  },
]

let backend: BackendAtencionSimulado

function crearBackend() {
  backend = crearBackendAtencionSimulado({
    solicitud: SOLICITUD_ASIGNADA,
    bitacora: BITACORA_INICIAL,
    autorId: usuario.id,
    asignacion: {
      id: '9c1e3a5b-7d2f-4e60-a8b4-6c0e2a4f8d17',
      request_id: REQUEST_ID,
      technician_id: TECNICO_ID,
      full_name: TECNICO.full_name,
      score: 87.5,
      score_breakdown: null,
      components: [],
      is_automatic: true,
      assigned_at: '2026-11-20T15:05:00Z',
    },
  })
  vi.stubGlobal('fetch', vi.fn(backend.fetch))
}

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[`/solicitudes/${REQUEST_ID}`]}>
        <Routes>
          <Route path="/solicitudes/:id" element={<SolicitudDetallePage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
  return queryClient
}

const panelAtencion = () => screen.getByRole('region', { name: 'Atención' })

/** Estatus que muestra la cabecera de la página. */
const estatusVisible = () =>
  within(screen.getByRole('banner')).getByText(
    /^(Asignada|En proceso|En espera|Resuelta|Cerrada)$/,
  )

/** Nombres de los botones del panel «Atención», en orden. */
const botonesDeAtencion = () =>
  within(panelAtencion())
    .queryAllByRole('button')
    .map((boton) => boton.textContent?.trim())

const entradasBitacora = () =>
  within(screen.getByRole('region', { name: 'Bitácora' })).getAllByRole(
    'listitem',
  )

/** Espera a que la bitácora tenga `total` entradas y devuelve la última. */
async function esperarEntrada(total: number) {
  await vi.waitFor(() => expect(entradasBitacora()).toHaveLength(total))
  return entradasBitacora().at(-1)!
}

/**
 * Escribe en un campo pegando el texto de una vez: teclear carácter a carácter
 * no aporta nada aquí y haría que el recorrido pasara de 5 segundos.
 */
async function escribir(
  user: ReturnType<typeof userEvent.setup>,
  campo: HTMLElement,
  texto: string,
) {
  await user.click(campo)
  await user.paste(texto)
}

async function esperarEstatus(texto: string) {
  await vi.waitFor(() => expect(estatusVisible()).toHaveTextContent(texto))
}

describe('SolicitudDetallePage: recorrido de la atención (S5-26, HU-04.1, HU-04.2)', () => {
  beforeEach(() => {
    usuario = TECNICO
  })

  afterEach(() => {
    // Ninguna llamada HTTP puede quedar sin respuesta simulada.
    expect(backend.rutasDesconocidas).toEqual([])
    vi.unstubAllGlobals()
  })

  it('el técnico lleva la solicitud de «Asignada» a «Cerrada» desde el detalle', async () => {
    const user = userEvent.setup()
    crearBackend()
    const queryClient = renderPage()

    // 1. Abre el detalle en «Asignada».
    await screen.findByRole('heading', {
      name: 'El proyector del aula 12 no enciende',
    })
    expect(estatusVisible()).toHaveTextContent('Asignada')
    expect(botonesDeAtencion()).toEqual([
      'Iniciar atención',
      'Registrar diagnóstico',
      'Resolver',
    ])
    expect(await esperarEntrada(2)).toHaveTextContent('Técnico asignado')

    // 2. Iniciar atención: «Asignada» → «En proceso».
    await user.click(
      within(panelAtencion()).getByRole('button', { name: 'Iniciar atención' }),
    )
    await esperarEstatus('En proceso')
    expect(botonesDeAtencion()).toEqual(['Registrar diagnóstico', 'Resolver'])
    let entrada = await esperarEntrada(3)
    expect(entrada).toHaveTextContent('Atención iniciada')
    expect(entrada).toHaveTextContent('Estado: Asignada → En proceso')
    expect(entrada).toHaveTextContent('Tú')

    // 3. Registrar diagnóstico: el estatus no cambia.
    await user.click(
      within(panelAtencion()).getByRole('button', {
        name: 'Registrar diagnóstico',
      }),
    )
    await escribir(
      user,
      within(panelAtencion()).getByLabelText('Diagnóstico'),
      'La lámpara del proyector está fundida.',
    )
    await user.click(
      within(panelAtencion()).getByRole('button', {
        name: 'Guardar diagnóstico',
      }),
    )
    entrada = await esperarEntrada(4)
    expect(entrada).toHaveTextContent('Diagnóstico registrado')
    expect(entrada).toHaveTextContent('La lámpara del proyector está fundida.')
    expect(entrada).not.toHaveTextContent('Estado:')
    expect(estatusVisible()).toHaveTextContent('En proceso')
    expect(botonesDeAtencion()).toEqual(['Editar diagnóstico', 'Resolver'])
    expect(
      within(
        screen.getByRole('region', { name: 'Diagnóstico y solución' }),
      ).getByText('La lámpara del proyector está fundida.'),
    ).toBeInTheDocument()

    // 4. «Marcar en espera» no está en el detalle (se ofrece en el listado):
    // la solicitud se pone en espera con la misma llamada que usa el listado.
    expect(
      screen.queryByRole('button', { name: /en espera/i }),
    ).not.toBeInTheDocument()
    await act(async () => {
      await putRequestOnHold(REQUEST_ID, 'external_input', 'Falta la lámpara.')
      await queryClient.invalidateQueries({ queryKey: ['solicitudes'] })
    })
    await esperarEstatus('En espera')
    entrada = await esperarEntrada(5)
    expect(entrada).toHaveTextContent('Reloj del SLA suspendido')
    expect(entrada).toHaveTextContent('Estado: En proceso → En espera')
    expect(entrada).toHaveTextContent(
      'Motivo: insumo externo. Falta la lámpara.',
    )
    // En «En espera» no se puede resolver ni iniciar; sí reanudar.
    expect(botonesDeAtencion()).toEqual(['Editar diagnóstico', 'Reanudar'])

    // 5. Reanudar: «En espera» → «En proceso».
    await user.click(
      within(panelAtencion()).getByRole('button', { name: 'Reanudar' }),
    )
    const confirmacion = screen.getByRole('dialog', {
      name: 'Reanudar atención',
    })
    await user.click(
      within(confirmacion).getByRole('button', { name: 'Sí, reanudar' }),
    )
    await esperarEstatus('En proceso')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(botonesDeAtencion()).toEqual(['Editar diagnóstico', 'Resolver'])
    entrada = await esperarEntrada(6)
    expect(entrada).toHaveTextContent('Reloj del SLA reanudado')
    expect(entrada).toHaveTextContent('Estado: En espera → En proceso')

    // 6. Resolver: ya hay diagnóstico, así que solo pide la solución.
    await user.click(
      within(panelAtencion()).getByRole('button', { name: 'Resolver' }),
    )
    const dialogoResolver = screen.getByRole('dialog', {
      name: 'Resolver solicitud',
    })
    expect(
      within(dialogoResolver).queryByRole('textbox', { name: 'Diagnóstico' }),
    ).not.toBeInTheDocument()
    await escribir(
      user,
      within(dialogoResolver).getByLabelText('Solución aplicada'),
      'Se reemplazó la lámpara del proyector.',
    )
    await user.click(
      within(dialogoResolver).getByRole('button', {
        name: 'Resolver solicitud',
      }),
    )
    await esperarEstatus('Resuelta')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(botonesDeAtencion()).toEqual(['Cerrar solicitud'])
    expect(
      within(panelAtencion()).getByText(
        'Solicitud resuelta. Se pidió al solicitante confirmar la solución.',
      ),
    ).toBeInTheDocument()
    entrada = await esperarEntrada(7)
    expect(entrada).toHaveTextContent('Solicitud resuelta')
    expect(entrada).toHaveTextContent('Estado: En proceso → Resuelta')
    expect(entrada).toHaveTextContent(
      'Solución aplicada: Se reemplazó la lámpara del proyector.',
    )

    // 7. Cerrar solicitud en nombre del solicitante: «Resuelta» → «Cerrada».
    await user.click(
      within(panelAtencion()).getByRole('button', { name: 'Cerrar solicitud' }),
    )
    const dialogoCerrar = screen.getByRole('dialog', {
      name: 'Cerrar solicitud',
    })
    await escribir(
      user,
      within(dialogoCerrar).getByLabelText('Notas (opcional)'),
      'Confirmó por teléfono.',
    )
    await user.click(
      within(dialogoCerrar).getByRole('button', { name: 'Confirmar cierre' }),
    )
    await esperarEstatus('Cerrada')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(botonesDeAtencion()).toEqual([])
    entrada = await esperarEntrada(8)
    expect(entrada).toHaveTextContent('Solicitud confirmada')
    expect(entrada).toHaveTextContent('Estado: Resuelta → Cerrada')
    expect(entrada).toHaveTextContent('Confirmó por teléfono.')

    // El backend simulado recibió cada acción una sola vez y en orden.
    expect(
      backend.peticiones.filter((peticion) => peticion.startsWith('POST')),
    ).toEqual([
      `POST /solicitudes/${REQUEST_ID}/iniciar`,
      `POST /solicitudes/${REQUEST_ID}/diagnostico`,
      `POST /solicitudes/${REQUEST_ID}/espera`,
      `POST /solicitudes/${REQUEST_ID}/reanudar`,
      `POST /solicitudes/${REQUEST_ID}/resolver`,
      `POST /solicitudes/${REQUEST_ID}/confirmar`,
    ])
    expect(backend.solicitud().status).toBe('closed')
  })

  it('el backend simulado responde 409 a una transición inválida', async () => {
    crearBackend()

    const respuesta = await fetch(
      `http://localhost:8000/solicitudes/${REQUEST_ID}/reanudar`,
      { method: 'POST' },
    )

    expect(respuesta.status).toBe(409)
    expect(backend.solicitud().status).toBe('assigned')
  })

  it('a un solicitante no se le muestra el panel «Atención»', async () => {
    usuario = SOLICITANTE
    crearBackend()
    renderPage()

    await screen.findByRole('heading', {
      name: 'El proyector del aula 12 no enciende',
    })
    await esperarEntrada(2)
    expect(estatusVisible()).toHaveTextContent('Asignada')
    expect(
      screen.queryByRole('region', { name: 'Atención' }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Iniciar atención' }),
    ).not.toBeInTheDocument()
  })
})
