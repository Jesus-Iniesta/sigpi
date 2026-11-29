import { useRef } from 'react'
import { Play } from 'lucide-react'
import { iniciarAtencion, type RequestDetail } from '@/api/seguimiento'
import { puedeIniciar } from '@/features/requests/estados-atencion'
import { useAccionAtencion } from '@/features/requests/use-acciones-atencion'
import { Button } from '@/shared/ui/button'
import { ErrorAlert } from '@/shared/ui/error-alert'

type IniciarAtencionButtonProps = {
  request: RequestDetail
}

/**
 * Botón «Iniciar atención» (HU-04.1): pasa la solicitud de «Asignada» a
 * «En proceso». Solo aparece cuando el estatus lo permite; al terminar bien,
 * el hook refresca el detalle y la bitácora.
 */
export function IniciarAtencionButton({ request }: IniciarAtencionButtonProps) {
  const iniciar = useAccionAtencion(request.id, iniciarAtencion)
  // Evita una segunda petición si se pulsa dos veces antes de re-renderizar.
  const enCurso = useRef(false)

  if (!puedeIniciar(request.status)) return null

  const handleClick = () => {
    if (enCurso.current) return
    enCurso.current = true
    iniciar.mutate(undefined, {
      onSettled: () => {
        enCurso.current = false
      },
    })
  }

  return (
    <div className="flex flex-col gap-2">
      <Button
        type="button"
        onClick={handleClick}
        disabled={iniciar.isPending}
        className="self-start"
      >
        <Play size={16} aria-hidden="true" />
        {iniciar.isPending ? 'Iniciando…' : 'Iniciar atención'}
      </Button>
      {iniciar.isError && <ErrorAlert error={iniciar.error} />}
    </div>
  )
}
