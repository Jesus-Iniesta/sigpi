import type { RequestDetail } from '@/api/seguimiento'
import { useAuth } from '@/features/auth/auth-context'
import { puedeAtender } from '@/features/requests/estados-atencion'
import { CerrarSolicitudAccion } from './CerrarSolicitudDialog'
import { DiagnosticoForm } from './DiagnosticoForm'
import { IniciarAtencionButton } from './IniciarAtencionButton'
import { ReanudarButton } from './ReanudarButton'
import { ResolverDialog } from './ResolverDialog'

type AccionesAtencionPanelProps = {
  request: RequestDetail
}

/**
 * Acciones con las que el técnico atiende la solicitud (HU-04.1, HU-04.2).
 * Solo se muestra a quien puede atender; cada acción decide si aparece según
 * el estatus de la solicitud.
 */
export function AccionesAtencionPanel({ request }: AccionesAtencionPanelProps) {
  const { user } = useAuth()
  if (!puedeAtender(user?.roles)) return null

  return (
    <section
      aria-labelledby="detalle-acciones-atencion"
      className="rounded-xl border border-[#dce6e4] bg-white p-6"
    >
      <h2 id="detalle-acciones-atencion" className="text-lg font-bold">
        Atención
      </h2>
      {/* La clave reinicia el estado de las acciones al cambiar de solicitud. */}
      <div key={request.id} className="mt-4 flex flex-wrap gap-3">
        <IniciarAtencionButton request={request} />
        <DiagnosticoForm request={request} />
        <ResolverDialog request={request} />
        <ReanudarButton request={request} />
        <CerrarSolicitudAccion request={request} />
      </div>
    </section>
  )
}
