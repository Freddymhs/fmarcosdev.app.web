import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import ArticleList from '../components/organisms/blog/ArticleList'
import type { Article } from '../types/article'

const buildArticle = (documentId: string): Article => ({
  id: documentId,
  documentId,
  title: `Artículo ${documentId}`,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  publishedAt: '2026-01-01T00:00:00.000Z',
})

const renderList = (overrides: Partial<React.ComponentProps<typeof ArticleList>> = {}) => {
  const props = {
    articles: [buildArticle('a1'), buildArticle('a2')],
    onOpen: vi.fn(),
    onLoadMore: vi.fn(),
    hasMore: false,
    loadingMore: false,
    ...overrides,
  }
  render(<ArticleList {...props} />)
  return props
}

describe('ArticleList', () => {
  it('muestra un botón por artículo y llama onOpen con su documentId', () => {
    const { onOpen } = renderList()
    const items = screen.getAllByTestId('article-list-item')
    expect(items).toHaveLength(2)
    fireEvent.click(items[1])
    expect(onOpen).toHaveBeenCalledWith('a2')
  })

  it('sin más páginas no muestra "Cargar más"', () => {
    renderList({ hasMore: false })
    expect(screen.queryByRole('button', { name: 'Cargar más' })).toBeNull()
  })

  it('con más páginas muestra "Cargar más" y lo dispara', () => {
    const { onLoadMore } = renderList({ hasMore: true })
    fireEvent.click(screen.getByRole('button', { name: 'Cargar más' }))
    expect(onLoadMore).toHaveBeenCalledTimes(1)
  })

  it('mientras carga el botón queda deshabilitado', () => {
    renderList({ hasMore: true, loadingMore: true })
    const loadingButton = screen.getByRole('button', { name: 'Cargando…' }) as HTMLButtonElement
    expect(loadingButton.disabled).toBe(true)
  })
})
