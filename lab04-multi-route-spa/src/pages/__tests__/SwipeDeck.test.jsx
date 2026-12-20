import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import SwipeDeck from '../SwipeDeck.jsx'

describe('HW2 — SwipeDeck (LIFO Undo, Asymmetric Score, Keyboard & Pointer)', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new Error('Offline fallback in unit test'))),
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('displays personalized player session and computes asymmetric score + LIFO undo', () => {
    render(<SwipeDeck />)

    expect(
      screen.getByText(/Player: Nguyen Ha Linh \(24520963\)/i),
    ).toBeInTheDocument()
    expect(screen.getByTestId('swipe-score')).toHaveTextContent('0')
    expect(screen.getByRole('heading', { name: /Minh Anh/i })).toBeInTheDocument()

    // ArrowRight => LIKE (+10)
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(screen.getByTestId('swipe-score')).toHaveTextContent('10')
    expect(screen.getByRole('heading', { name: /Gia Huy/i })).toBeInTheDocument()

    // ArrowLeft => PASS (-5 => total 5)
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(screen.getByTestId('swipe-score')).toHaveTextContent('5')
    expect(screen.getByRole('heading', { name: /Khánh Linh/i })).toBeInTheDocument()

    // ArrowUp => SUPERLIKE (+15 => total 20)
    fireEvent.keyDown(window, { key: 'ArrowUp' })
    expect(screen.getByTestId('swipe-score')).toHaveTextContent('20')
    expect(screen.getByRole('heading', { name: /Đức Thịnh/i })).toBeInTheDocument()

    // Backspace => LIFO Undo (removes SUPERLIKE => total 5, back to Khánh Linh)
    fireEvent.keyDown(window, { key: 'Backspace' })
    expect(screen.getByTestId('swipe-score')).toHaveTextContent('5')
    expect(screen.getByRole('heading', { name: /Khánh Linh/i })).toBeInTheDocument()
  })

  it('supports pointer swipe with ±50px threshold and guards against pointerUp without pointerDown', () => {
    render(<SwipeDeck />)

    const card = screen.getByTestId('active-swipe-card')

    // Slide 30 guard: pointerUp without prior pointerDown must do nothing
    fireEvent.pointerUp(card, { clientX: 300, clientY: 100 })
    expect(screen.getByTestId('swipe-score')).toHaveTextContent('0')
    expect(screen.getByRole('heading', { name: /Minh Anh/i })).toBeInTheDocument()

    // Small drag (< 50px) must not trigger swipe
    fireEvent.pointerDown(card, { clientX: 100, clientY: 100 })
    fireEvent.pointerUp(card, { clientX: 130, clientY: 100 })
    expect(screen.getByTestId('swipe-score')).toHaveTextContent('0')

    // Swipe right (+80px >= 50px) => LIKE (+10)
    fireEvent.pointerDown(card, { clientX: 100, clientY: 100 })
    fireEvent.pointerUp(card, { clientX: 180, clientY: 100 })
    expect(screen.getByTestId('swipe-score')).toHaveTextContent('10')
    expect(screen.getByRole('heading', { name: /Gia Huy/i })).toBeInTheDocument()

    // Swipe left (-80px <= -50px) => PASS (-5 => total 5)
    const nextCard = screen.getByTestId('active-swipe-card')
    fireEvent.pointerDown(nextCard, { clientX: 200, clientY: 100 })
    fireEvent.pointerUp(nextCard, { clientX: 120, clientY: 100 })
    expect(screen.getByTestId('swipe-score')).toHaveTextContent('5')
  })
})
