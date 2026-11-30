import { useQuery } from '@tanstack/react-query'
import {
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  FileSearch,
  FileText,
  ShieldCheck,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { getHealth } from '@/api/health'
import {
  getActividadPanel,
  getResumenPanel,
  type ResumenPanel,
} from '@/api/panel'
import { useAuth } from '@/features/auth/auth-context'
import { haceCuanto } from './hace-cuanto'
import { statusLabel } from '@/features/requests/request-labels'
import { Button } from '@/shared/ui/button'

// Roles que operan el servicio y ven el panel completo.
const staffRoles = ['administrator', 'service_manager', 'support_agent']

const roleLabels: Record<string, string> = {
  administrator: 'Administrador',
  service_manager: 'Jefe de servicio',
  support_agent: 'Técnico de soporte',
  classifier: 'Clasificador',
  knowledge_manager: 'Gestor de conocimiento',
  auditor: 'Auditor',
  requester: 'Solicitante',
}

type Metrica = {
  label: string
  value: string
  detail: string
  icon: typeof FileText
  color: string
  bg: string
}

function plural(n: number, singular: string, varios: string): string {
  return `${n} ${n === 1 ? singular : varios}`
}

function construirMetricas(resumen: ResumenPanel | undefined): Metrica[] {
  const cifra = (n: number | undefined) => (n === undefined ? '—' : String(n))
  const cumplimiento = resumen?.cumplimiento_sla_mes

  return [
    {
      label: 'Solicitudes activas',
      value: cifra(resumen?.activas),
      detail: !resumen
        ? 'Abiertas en este momento'
        : resumen.sin_asignar === 0
          ? 'Todas tienen técnico asignado'
          : `${plural(resumen.sin_asignar, 'pendiente', 'pendientes')} de asignar`,
      icon: FileText,
      color: 'text-[#0f766e]',
      bg: 'bg-[#d9eee9]',
    },
    {
      label: 'En seguimiento',
      value: cifra(resumen?.en_seguimiento),
      detail: !resumen
        ? 'Asignadas a un técnico'
        : resumen.requieren_atencion === 0
          ? 'Ninguna en riesgo de SLA'
          : `${plural(resumen.requieren_atencion, 'requiere', 'requieren')} atención por SLA`,
      icon: Clock3,
      color: 'text-[#b7791f]',
      bg: 'bg-[#f8edcf]',
    },
    {
      label: 'Resueltas este mes',
      value: cifra(resumen?.resueltas_mes),
      detail: !resumen
        ? 'Desde el día 1 del mes'
        : cumplimiento === null || cumplimiento === undefined
          ? 'Sin acuerdos de SLA que medir'
          : `${cumplimiento}% dentro del SLA`,
      icon: CheckCircle2,
      color: 'text-[#39735e]',
      bg: 'bg-[#e1f0e5]',
    },
  ]
}

function getGreeting(date: Date): string {
  const hour = date.getHours()
  if (hour < 12) return 'Buenos días'
  if (hour < 19) return 'Buenas tardes'
  return 'Buenas noches'
}

export function DashboardPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const health = useQuery({
    queryKey: ['health'],
    queryFn: getHealth,
    retry: 1,
  })

  const isStaff = user?.roles.some((role) => staffRoles.includes(role)) ?? false
  const resumen = useQuery({
    queryKey: ['panel', 'resumen'],
    queryFn: getResumenPanel,
    enabled: isStaff,
    refetchInterval: 60_000,
  })
  const metrics = construirMetricas(resumen.data)
  const actividad = useQuery({
    queryKey: ['panel', 'actividad'],
    queryFn: () => getActividadPanel(),
    enabled: isStaff,
    refetchInterval: 60_000,
  })
  const isRequester = user?.roles.includes('requester') ?? false
  const firstName = user?.full_name.split(' ')[0] ?? ''
  const roleLabel =
    user?.roles.map((role) => roleLabels[role] ?? role).join(', ') ?? ''

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-xs font-bold tracking-[0.16em] text-[#0f766e] uppercase">
            {roleLabel
              ? `Panel de ${roleLabel.toLowerCase()}`
              : 'Panel de control'}
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-[#17212b] sm:text-4xl">
            {getGreeting(new Date())}
            {firstName ? `, ${firstName}` : ''}
          </h1>
          <p className="mt-2 text-[#718096]">
            {isStaff
              ? 'Aquí tienes el pulso de la gestión institucional.'
              : 'Registra tus solicitudes de soporte y consulta su avance.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {isRequester && (
            <Button
              variant="secondary"
              onClick={() => navigate('/mis-solicitudes')}
            >
              <FileSearch size={16} />
              Mis solicitudes
            </Button>
          )}
          <Button
            onClick={() =>
              navigate('/solicitudes', { state: { openForm: true } })
            }
          >
            <ArrowUpRight size={16} />
            Nueva solicitud
          </Button>
        </div>
      </section>

      {isStaff && (
        <>
          <section className="grid gap-4 md:grid-cols-3">
            {metrics.map(({ label, value, detail, icon: Icon, color, bg }) => (
              <article
                key={label}
                className="rounded-xl border border-[#dce6e4] bg-white p-5 shadow-[0_8px_24px_rgba(35,64,62,0.04)]"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-[#718096]">{label}</p>
                    <p className="mt-3 font-mono text-3xl font-bold tracking-tight">
                      {value}
                    </p>
                  </div>
                  <div
                    className={`grid size-10 place-items-center rounded-lg ${bg} ${color}`}
                  >
                    <Icon size={19} />
                  </div>
                </div>
                <p className="mt-4 text-xs text-[#718096]">{detail}</p>
              </article>
            ))}
          </section>
          {resumen.isError && (
            <p role="alert" className="-mt-4 text-xs text-[#b42318]">
              No se pudieron cargar las cifras del panel.
            </p>
          )}

          <section className="grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
            <article className="rounded-xl border border-[#dce6e4] bg-white p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold">Actividad reciente</h2>
                  <p className="mt-1 text-sm text-[#718096]">
                    Últimos movimientos en la bitácora de solicitudes
                  </p>
                </div>
                <Button
                  variant="ghost"
                  onClick={() => navigate('/solicitudes')}
                >
                  Ver todo
                </Button>
              </div>
              {actividad.isPending && (
                <p className="mt-6 text-sm text-[#87959c]">
                  Cargando actividad…
                </p>
              )}
              {actividad.isError && (
                <p role="alert" className="mt-6 text-sm text-[#b42318]">
                  No se pudo cargar la actividad reciente.
                </p>
              )}
              {actividad.isSuccess && actividad.data.length === 0 && (
                <p className="mt-6 text-sm text-[#87959c]">
                  Todavía no hay actividad que mostrar.
                </p>
              )}
              {actividad.isSuccess && actividad.data.length > 0 && (
                <ul className="mt-6 divide-y divide-[#edf2f1]">
                  {actividad.data.map((evento) => (
                    <li key={evento.id}>
                      <Link
                        to={`/solicitudes/${evento.solicitud_id}`}
                        className="flex items-center gap-4 py-4 hover:bg-[#f7faf9]"
                      >
                        <div className="grid size-9 shrink-0 place-items-center rounded-full bg-[#edf6f4] text-[#0f766e]">
                          <ShieldCheck size={17} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">
                            {evento.accion} · {evento.folio}
                          </p>
                          <p className="mt-1 truncate text-xs text-[#87959c]">
                            <time dateTime={evento.fecha}>
                              {haceCuanto(evento.fecha)}
                            </time>
                            {' · '}
                            {evento.autor ?? 'Sistema SIGPI'}
                            {' · '}
                            {evento.titulo}
                          </p>
                        </div>
                        {evento.estatus_nuevo && (
                          <span className="shrink-0 rounded-full bg-[#f8edcf] px-2 py-0.5 text-xs text-[#8a5a12]">
                            {statusLabel(evento.estatus_nuevo)}
                          </span>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </article>
            <article className="rounded-xl bg-[#123b3a] p-6 text-white">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-white/70">
                  Conexión API
                </p>
                <span
                  className={`size-2 rounded-full ${health.isSuccess ? 'bg-[#8bd3a8]' : 'bg-[#e6b85c]'}`}
                />
              </div>
              <h2 className="mt-8 text-2xl font-bold">
                {health.isSuccess ? 'Sistema operativo' : 'Esperando backend'}
              </h2>
              <p className="mt-2 text-sm leading-6 text-white/60">
                {health.isSuccess
                  ? `${health.data.service} responde correctamente.`
                  : 'Inicia FastAPI en el puerto 8000 para verificar la conexión.'}
              </p>
              <div className="mt-8 border-t border-white/10 pt-4 text-xs text-white/45">
                GET /health · TanStack Query
              </div>
            </article>
          </section>
        </>
      )}

      {!isStaff && (
        <section className="rounded-xl border border-[#dce6e4] bg-white p-6">
          <h2 className="text-lg font-bold">¿Cómo funciona?</h2>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-[#718096]">
            <li>Registra tu solicitud con «Nueva solicitud».</li>
            <li>El sistema la clasifica y le asigna una prioridad.</li>
            <li>
              Consulta su estatus en «Mis solicitudes» y confirma la solución
              cuando se resuelva.
            </li>
          </ol>
        </section>
      )}
    </div>
  )
}
