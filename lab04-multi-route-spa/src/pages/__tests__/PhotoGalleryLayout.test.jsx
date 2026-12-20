import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import PhotoGalleryLayout from '../PhotoGalleryLayout.jsx'

function LocationProbe() {
  const location = useLocation()
  return <output data-testid="location-search">{location.search}</output>
}

describe('HW1 — PhotoGalleryLayout (useSearchParams & native <dialog>)', () => {
  beforeAll(() => {
    HTMLDialogElement.prototype.showModal = vi.fn(function showModalMock() {
      this.open = true
    })
    HTMLDialogElement.prototype.close = vi.fn(function closeMock() {
      this.open = false
    })
  })

  it('filters photos by category query param and preserves category when closing dialog', () => {
    render(
      <MemoryRouter initialEntries={['/gallery?category=tribunal']}>
        <Routes>
          <Route
            path="/gallery"
            element={
              <>
                <PhotoGalleryLayout />
                <LocationProbe />
              </>
            }
          />
        </Routes>
      </MemoryRouter>,
    )

    // Only tribunal photos should be visible
    expect(
      screen.getByRole('heading', { name: /Himass Fair-Play Replay Frame/i }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: /React Router v7 Lazy Route Graph/i }),
    ).not.toBeInTheDocument()

    // Open modal for a tribunal photo
    const openBtn = screen.getByRole('button', {
      name: /Xem chi tiết Himass Fair-Play Replay Frame/i,
    })
    fireEvent.click(openBtn)

    expect(screen.getByTestId('location-search').textContent).toContain(
      'category=tribunal',
    )
    expect(screen.getByTestId('location-search').textContent).toContain(
      'photoId=ev-03',
    )

    // Close button must have accessible aria-label
    const closeBtn = screen.getByRole('button', { name: /Đóng hộp thoại/i })
    expect(closeBtn).toHaveAttribute('aria-label')
    fireEvent.click(closeBtn)

    // Category filter MUST still be preserved after closing dialog (Slide 29 fix)
    const finalSearch = screen.getByTestId('location-search').textContent
    expect(finalSearch).toContain('category=tribunal')
    expect(finalSearch).not.toContain('photoId=')
  })

  it('switches category filter via filter buttons', () => {
    render(
      <MemoryRouter initialEntries={['/gallery']}>
        <Routes>
          <Route
            path="/gallery"
            element={
              <>
                <PhotoGalleryLayout />
                <LocationProbe />
              </>
            }
          />
        </Routes>
      </MemoryRouter>,
    )

    const archBtn = screen.getByRole('button', { name: /architecture/i })
    fireEvent.click(archBtn)

    expect(screen.getByTestId('location-search').textContent).toBe(
      '?category=architecture',
    )
    expect(
      screen.getByRole('heading', { name: /React Router v7 Lazy Route Graph/i }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: /Himass Fair-Play Replay Frame/i }),
    ).not.toBeInTheDocument()
  })
})
