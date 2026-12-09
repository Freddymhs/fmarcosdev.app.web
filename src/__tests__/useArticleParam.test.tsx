import { describe, it, expect } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter, useLocation } from 'react-router'
import { useArticleParam } from '../hooks/useArticleParam'
import type { Article } from '../types/article'

const buildArticle = (documentId: string): Article => ({
  id: documentId,
  documentId,
  title: `Artículo ${documentId}`,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  publishedAt: '2026-01-01T00:00:00.000Z',
  content: '# Hola',
})

const ARTICLES = [buildArticle('a1'), buildArticle('a2')]

const renderWithRoute = (initialEntry: string, isReady = true) => {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <MemoryRouter initialEntries={[initialEntry]}>{children}</MemoryRouter>
  )
  return renderHook(
    () => ({
      article: useArticleParam(ARTICLES, isReady),
      location: useLocation(),
    }),
    { wrapper },
  )
}

describe('useArticleParam', () => {
  it('sin parámetro no hay artículo seleccionado', () => {
    const { result } = renderWithRoute('/blog')
    expect(result.current.article.selectedArticle).toBeUndefined()
  })

  it('deriva el artículo desde ?articulo=', () => {
    const { result } = renderWithRoute('/blog?articulo=a2')
    expect(result.current.article.selectedArticle?.documentId).toBe('a2')
  })

  it('openArticle agrega el parámetro a la URL', () => {
    const { result } = renderWithRoute('/blog')
    act(() => result.current.article.openArticle('a1'))
    expect(result.current.location.search).toBe('?articulo=a1')
    expect(result.current.article.selectedArticle?.documentId).toBe('a1')
  })

  it('closeArticle quita el parámetro si se entró directo por enlace', () => {
    const { result } = renderWithRoute('/blog?articulo=a1')
    act(() => result.current.article.closeArticle())
    expect(result.current.location.search).toBe('')
    expect(result.current.article.selectedArticle).toBeUndefined()
  })

  it('un id desconocido se limpia cuando los artículos ya cargaron', () => {
    const { result } = renderWithRoute('/blog?articulo=no-existe', true)
    expect(result.current.location.search).toBe('')
  })

  it('un id desconocido NO se limpia mientras los artículos cargan', () => {
    const { result } = renderWithRoute('/blog?articulo=a1', false)
    expect(result.current.location.search).toBe('?articulo=a1')
  })
})
