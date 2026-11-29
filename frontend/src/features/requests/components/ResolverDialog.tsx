import { useEffect, useState } from 'react'
import { CheckCircle2, X } from 'lucide-react'
import { resolverSolicitud, type RequestDetail } from '@/api/seguimiento'
import { puedeResolver } from '@/features/requests/estados-atencion'
import { useAccionAtencion } from '@/features/requests/use-acciones-atencion'
import { Button } from '@/shared/ui/button'
import { ErrorAlert } from '@/shared/ui/error-alert'
import { getFieldErrors } from '@/shared/lib/error-messages'
import { cn } from '@/shared/lib/utils'

type ResolverDialogProps = {
  request: RequestDetail
}

type ResolverVariables = {
  solution: string
  diagnosis?: string
}

type FormErrors = {
  solution?: string
  diagnosis?: string
}

const AVISO_RESUELTA =
  'Solicitud resuelta. Se pidió al solicitante confirmar la solución.'

const textareaClass = (hasError: boolean) =>
  cn(
    'mt-1.5 w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-[#17212b] placeholder:text-[#94a3b8] focus:ring-2 focus:outline-none',
    hasError
      ? 'border-red-400 focus:ring-red-200'
      : 'border-[#d7e0df] focus:border-[#0f766e] focus:ring-[#0f766e]/20',
  )

/**
 * Botón «Resolver» y su diálogo (HU-04.1). Pide la solución aplicada y, si la
 * solicitud aún no tiene diagnóstico, también el diagnóstico. Solo aparece
 * cuando el estatus permite resolver («Asignada» o «En proceso»).
 */
export function ResolverDialog({ request }: ResolverDialogProps) {
  const [open, setOpen] = useState(false)
  const [solution, setSolution] = useState('')
  const [diagnosis, setDiagnosis] = useState('')
  const [errors, setErrors] = useState<FormErrors>({})

  const pideDiagnostico = !request.diagnosis?.trim()

  const resolver = useAccionAtencion(
    request.id,
    (requestId, variables: ResolverVariables) =>
      resolverSolicitud(requestId, variables.solution, variables.diagnosis),
  )

  const close = () => {
    if (resolver.isPending) return
    setOpen(false)
    setErrors({})
    resolver.reset()
  }

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  })

  const handleSubmit = () => {
    const validationErrors: FormErrors = {}
    if (!solution.trim()) {
      validationErrors.solution = 'Describe la solución aplicada.'
    }
    if (pideDiagnostico && !diagnosis.trim()) {
      validationErrors.diagnosis = 'Registra el diagnóstico.'
    }
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    resolver.mutate(pideDiagnostico ? { solution, diagnosis } : { solution }, {
      onSuccess: () => setOpen(false),
    })
  }

  // Errores de validación del servidor, pintados bajo su campo.
  const serverFieldErrors = getFieldErrors(resolver.error)
  const solutionError = errors.solution ?? serverFieldErrors.solution
  const diagnosisError = errors.diagnosis ?? serverFieldErrors.diagnosis
  const hasFieldErrors = Object.keys(serverFieldErrors).length > 0

  // Tras resolver, el estatus cambia y el botón desaparece, pero el aviso queda.
  if (resolver.isSuccess && !open) {
    return (
      <div
        role="status"
        className="flex items-start gap-2 rounded-lg bg-green-50 px-3 py-2.5 text-sm text-green-700"
      >
        <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
        <span>{AVISO_RESUELTA}</span>
      </div>
    )
  }

  if (!puedeResolver(request.status)) return null

  return (
    <>
      <Button type="button" onClick={() => setOpen(true)}>
        <CheckCircle2 size={16} />
        Resolver
      </Button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="resolver-titulo"
            className="w-full max-w-md rounded-xl bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[#edf2f1] px-6 py-4">
              <div>
                <h2
                  id="resolver-titulo"
                  className="text-lg font-bold text-[#17212b]"
                >
                  Resolver solicitud
                </h2>
                <p className="mt-0.5 text-sm text-[#718096]">
                  Folio: {request.folio}
                </p>
              </div>
              <button
                type="button"
                onClick={close}
                disabled={resolver.isPending}
                className="rounded-md p-1 text-[#87959c] hover:bg-[#e7efee] hover:text-[#17212b]"
                aria-label="Cerrar"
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
              {pideDiagnostico ? (
                <div>
                  <label
                    htmlFor="resolver-diagnosis"
                    className="block text-sm font-medium text-[#334155]"
                  >
                    Diagnóstico
                  </label>
                  <textarea
                    id="resolver-diagnosis"
                    value={diagnosis}
                    onChange={(e) => setDiagnosis(e.target.value)}
                    rows={3}
                    required
                    aria-invalid={diagnosisError ? true : undefined}
                    aria-describedby={
                      diagnosisError ? 'resolver-diagnosis-error' : undefined
                    }
                    placeholder="Ej. Cable de red dañado…"
                    className={textareaClass(Boolean(diagnosisError))}
                  />
                  {diagnosisError && (
                    <p
                      id="resolver-diagnosis-error"
                      className="mt-1 text-xs text-red-600"
                    >
                      {diagnosisError}
                    </p>
                  )}
                </div>
              ) : (
                <div>
                  <p className="text-sm font-medium text-[#334155]">
                    Diagnóstico
                  </p>
                  <p className="mt-1.5 text-sm whitespace-pre-line text-[#52616b]">
                    {request.diagnosis}
                  </p>
                </div>
              )}

              <div>
                <label
                  htmlFor="resolver-solution"
                  className="block text-sm font-medium text-[#334155]"
                >
                  Solución aplicada
                </label>
                <textarea
                  id="resolver-solution"
                  value={solution}
                  onChange={(e) => setSolution(e.target.value)}
                  rows={3}
                  required
                  aria-invalid={solutionError ? true : undefined}
                  aria-describedby={
                    solutionError ? 'resolver-solution-error' : undefined
                  }
                  placeholder="Ej. Se reemplazó el cable de red…"
                  className={textareaClass(Boolean(solutionError))}
                />
                {solutionError && (
                  <p
                    id="resolver-solution-error"
                    className="mt-1 text-xs text-red-600"
                  >
                    {solutionError}
                  </p>
                )}
              </div>

              {resolver.isError && !hasFieldErrors && (
                <ErrorAlert error={resolver.error} />
              )}

              <div className="flex justify-end gap-3 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={close}
                  disabled={resolver.isPending}
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={resolver.isPending}>
                  {resolver.isPending ? 'Resolviendo…' : 'Resolver solicitud'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
