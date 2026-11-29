import { useState } from 'react'
import { Lock, X } from 'lucide-react'
import { confirmarCierre, type RequestDetail } from '@/api/seguimiento'
import { puedeCerrar } from '@/features/requests/estados-atencion'
import { useAccionAtencion } from '@/features/requests/use-acciones-atencion'
import { Button } from '@/shared/ui/button'
import { ErrorAlert } from '@/shared/ui/error-alert'
import { cn } from '@/shared/lib/utils'

export const MAX_NOTAS_CIERRE = 500

type CerrarSolicitudDialogProps = {
  request: RequestDetail
  onClose: () => void
}

/**
 * Diálogo para que el personal confirme el cierre de una solicitud resuelta
 * en nombre del solicitante (HU-04.1), por ejemplo cuando este confirmó la
 * solución por teléfono.
 */
export function CerrarSolicitudDialog({
  request,
  onClose,
}: CerrarSolicitudDialogProps) {
  const [notes, setNotes] = useState('')
  const cerrar = useAccionAtencion(request.id, confirmarCierre)

  const excedeLimite = notes.length > MAX_NOTAS_CIERRE

  const handleSubmit = () => {
    if (excedeLimite || cerrar.isPending) return
    cerrar.mutate(notes, { onSuccess: onClose })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cerrar-solicitud-titulo"
        className="w-full max-w-md rounded-xl bg-white shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-[#edf2f1] px-6 py-4">
          <div>
            <h2
              id="cerrar-solicitud-titulo"
              className="text-lg font-bold text-[#17212b]"
            >
              Cerrar solicitud
            </h2>
            <p className="mt-0.5 text-sm text-[#718096]">
              Folio: {request.folio}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={cerrar.isPending}
            className="rounded-md p-1 text-[#87959c] hover:bg-[#e7efee] hover:text-[#17212b] disabled:opacity-50"
            aria-label="Cerrar diálogo"
          >
            <X size={18} />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            handleSubmit()
          }}
          className="space-y-4 px-6 py-5"
          noValidate
        >
          <p className="text-sm text-[#334155]">
            Usa esta opción cuando el solicitante confirmó la solución por otro
            medio.
          </p>

          <div>
            <label
              htmlFor="cerrar-solicitud-notas"
              className="block text-sm font-medium text-[#334155]"
            >
              Notas (opcional)
            </label>
            <textarea
              id="cerrar-solicitud-notas"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              aria-invalid={excedeLimite}
              aria-describedby="cerrar-solicitud-contador"
              placeholder="Ej. El solicitante confirmó por teléfono…"
              className={cn(
                'mt-1.5 w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-[#17212b] placeholder:text-[#94a3b8] focus:ring-2 focus:outline-none',
                excedeLimite
                  ? 'border-red-400 focus:ring-red-200'
                  : 'border-[#d7e0df] focus:border-[#0f766e] focus:ring-[#0f766e]/20',
              )}
            />
            <p
              id="cerrar-solicitud-contador"
              className={cn(
                'mt-1 text-right text-xs',
                excedeLimite ? 'text-red-600' : 'text-[#718096]',
              )}
            >
              {notes.length}/{MAX_NOTAS_CIERRE}
            </p>
            {excedeLimite && (
              <p className="mt-1 text-xs text-red-600">
                Las notas no pueden pasar de {MAX_NOTAS_CIERRE} caracteres.
              </p>
            )}
          </div>

          {cerrar.isError && <ErrorAlert error={cerrar.error} />}

          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={cerrar.isPending}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={cerrar.isPending || excedeLimite}>
              <Lock size={16} aria-hidden="true" />
              {cerrar.isPending ? 'Cerrando…' : 'Confirmar cierre'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

type CerrarSolicitudAccionProps = {
  request: RequestDetail
}

/** Botón «Cerrar solicitud»; solo aparece cuando la solicitud está resuelta. */
export function CerrarSolicitudAccion({ request }: CerrarSolicitudAccionProps) {
  const [open, setOpen] = useState(false)
  if (!puedeCerrar(request.status)) return null

  return (
    <>
      <Button type="button" onClick={() => setOpen(true)}>
        <Lock size={16} aria-hidden="true" />
        Cerrar solicitud
      </Button>
      {open && (
        <CerrarSolicitudDialog
          request={request}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  )
}
