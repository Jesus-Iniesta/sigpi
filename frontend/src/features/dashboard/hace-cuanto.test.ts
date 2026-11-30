import { describe, expect, it } from 'vitest'
import { haceCuanto } from './hace-cuanto'

const AHORA = new Date('2026-11-30T12:00:00Z')

describe('haceCuanto', () => {
  it.each([
    ['2026-11-30T11:59:30Z', 'hace un momento'],
    ['2026-11-30T11:55:00Z', 'hace 5 minutos'],
    ['2026-11-30T10:00:00Z', 'hace 2 horas'],
    ['2026-11-29T12:00:00Z', 'ayer'],
    ['2026-11-25T12:00:00Z', 'hace 5 días'],
    // Reloj del servidor adelantado: nunca «dentro de…».
    ['2026-11-30T18:00:00Z', 'hace un momento'],
  ])('%s → %s', (fecha, esperado) => {
    expect(haceCuanto(fecha, AHORA)).toBe(esperado)
  })
})
