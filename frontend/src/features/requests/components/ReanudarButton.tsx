import { useState } from 'react'
import { PlayCircle } from 'lucide-react'
import { reanudarSolicitud, type RequestStatus } from '@/api/seguimiento'
import { puedeReanudar } from '@/features/requests/estados-atencion'
import { useAccionAtencion } from '@/features/requests/use-acciones-atencion'
import { Button } from '@/shared/ui/button'
import { ErrorAlert } from '@/shared/ui/error-alert'

type ReanudarButtonProps = {
  request: { id: string; folio?: string; status: RequestStatus }
  variant?: 'primary' | 'secondary' | 'ghost'
}

/**
 * Reanuda la atención de una solicitud «En espera» (HU-04.2): pide
 * confirmación y, al aceptar, la solicitud vuelve a «En proceso».
 */
export function ReanudarButton({
  request,
  variant = 'secondary',
}: ReanudarButtonProps) {
  const [confirming, setConfirming] = useState(false)
  const reanudar = useAccionAtencion(request.id, reanudarSolicitud)

  if (!puedeReanudar(request.status)) return null

  const titleId = `reanudar-titulo-${request.id}`

  const close = () => {
    setConfirming(false)
    reanudar.reset()
  }

  return (
    <>
      <Button
        type="button"
        variant={variant}
        onClick={() => setConfirming(true)}
      >
        <PlayCircle size={16} />
        Reanudar
      </Button>

      {confirming && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="w-full max-w-md rounded-xl bg-white shadow-xl"
          >
            <div className="border-b border-[#edf2f1] px-6 py-4">
              <h2 id={titleId} className="text-lg font-bold text-[#17212b]">
                Reanudar atención
              </h2>
              {request.folio && (
                <p className="mt-0.5 text-sm text-[#718096]">
                  Folio: {request.folio}
                </p>
              )}
            </div>
            <div className="space-y-4 px-6 py-5">
              <p className="text-sm text-[#334155]">
                ¿Reanudar la atención? El reloj del SLA vuelve a correr.
              </p>
              {reanudar.isError && <ErrorAlert error={reanudar.error} />}
              <div className="flex justify-end gap-3 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={close}
                  disabled={reanudar.isPending}
                >
                  Cancelar
                </Button>
                <Button
                  type="button"
                  disabled={reanudar.isPending}
                  onClick={() =>
                    reanudar.mutate(undefined, { onSuccess: close })
                  }
                >
                  {reanudar.isPending ? 'Reanudando…' : 'Sí, reanudar'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
