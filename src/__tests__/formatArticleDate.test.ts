import { describe, it, expect } from 'vitest'
import { formatArticleDate } from '../utils/formatArticleDate'

describe('formatArticleDate', () => {
  it('formatea en español con mes en letras', () => {
    expect(formatArticleDate('2026-03-15T12:00:00.000Z')).toBe('15 de marzo de 2026')
  })

  it('no rompe con fecha inválida: devuelve el texto de Intl', () => {
    expect(formatArticleDate('no-es-fecha')).toBe('Invalid Date')
  })
})
