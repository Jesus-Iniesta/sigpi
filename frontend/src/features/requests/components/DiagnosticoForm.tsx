import { useState } from 'react'
import { Stethoscope } from 'lucide-react'
import { registrarDiagnostico, type RequestDetail } from '@/api/seguimiento'
import { puedeDiagnosticar } from '@/features/requests/estados-atencion'
import { useAccionAtencion } from '@/features/requests/use-acciones-atencion'
import { Button } from '@/shared/ui/button'
import { ErrorAlert } from '@/shared/ui/error-alert'
import { cn } from '@/shared/lib/utils'

type DiagnosticoFormProps = {
  request: RequestDetail
}

const MENSAJE_VACIO = 'Escribe el diagnóstico.'

/**
 * Registra o edita el diagnóstico técnico de la solicitud (HU-04.1). Solo
 * aparece en los estatus en que el backend admite el diagnóstico.
 */
export function DiagnosticoForm({ request }: DiagnosticoFormProps) {
  const [abierto, setAbierto] = useState(false)
  const [texto, setTexto] = useState('')
  const [errorCampo, setErrorCampo] = useState<string | null>(null)
  const mutation = useAccionAtencion(request.id, registrarDiagnostico)

  if (!puedeDiagnosticar(request.status)) return null

  const tieneDiagnostico = Boolean(request.diagnosis?.trim())

  const abrir = () => {
    setTexto(request.diagnosis ?? '')
    setErrorCampo(null)
    mutation.reset()
    setAbierto(true)
  }

  const cancelar = () => {
    setAbierto(false)
    setErrorCampo(null)
    mutation.reset()
  }

  const guardar = () => {
    const diagnosis = texto.trim()
    if (!diagnosis) {
      setErrorCampo(MENSAJE_VACIO)
      return
    }
    setErrorCampo(null)
    mutation.mutate(diagnosis, { onSuccess: () => setAbierto(false) })
  }

  if (!abierto) {
    return (
      <Button type="button" variant="secondary" onClick={abrir}>
        <Stethoscope size={16} aria-hidden="true" />
        {tieneDiagnostico ? 'Editar diagnóstico' : 'Registrar diagnóstico'}
      </Button>
    )
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        guardar()
      }}
      className="w-full space-y-3"
      noValidate
    >
      <div>
        <label
          htmlFor="diagnostico-texto"
          className="block text-sm font-medium text-[#334155]"
        >
          Diagnóstico
        </label>
        <textarea
          id="diagnostico-texto"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          rows={4}
          aria-invalid={errorCampo !== null}
          aria-describedby={errorCampo ? 'diagnostico-error' : undefined}
          placeholder="Ej. El cable de red del equipo está dañado…"
          className={cn(
            'mt-1.5 w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-[#17212b] placeholder:text-[#94a3b8] focus:ring-2 focus:outline-none',
            errorCampo
              ? 'border-red-400 focus:ring-red-200'
              : 'border-[#d7e0df] focus:border-[#0f766e] focus:ring-[#0f766e]/20',
          )}
        />
        {errorCampo && (
          <p id="diagnostico-error" className="mt-1 text-xs text-red-600">
            {errorCampo}
          </p>
        )}
      </div>

      {mutation.isError && <ErrorAlert error={mutation.error} />}

      <div className="flex justify-end gap-3">
        <Button
          type="button"
          variant="secondary"
          onClick={cancelar}
          disabled={mutation.isPending}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? 'Guardando…' : 'Guardar diagnóstico'}
        </Button>
      </div>
    </form>
  )
}
