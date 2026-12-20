import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { describe, expect, it } from 'vitest'
import PeopleLayout from '../PeopleLayout.jsx'
import PersonDetail from '../PersonDetail.jsx'

function renderPeopleRoute(initialEntry = '/sprint1/24520963') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/sprint1" element={<PeopleLayout />}>
          <Route path=":id" element={<PersonDetail />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

describe('Sprint 1 — PeopleLayout & PersonDetail', () => {
  it('marks the active NavLink for the selected person', () => {
    renderPeopleRoute('/sprint1/24520963')

    const activeLink = screen.getByRole('link', { name: /Nguyen Ha Linh/i })
    expect(activeLink).toHaveAttribute('aria-current', 'page')
    expect(activeLink.className).toMatch(/active/)

    const inactiveLink = screen.getByRole('link', { name: /Tran Minh Khoa/i })
    expect(inactiveLink).not.toHaveAttribute('aria-current', 'page')
  })

  it('renders person details inside semantic <dl>/<dt>/<dd> elements', () => {
    const { container } = renderPeopleRoute('/sprint1/24520963')

    expect(
      screen.getByRole('heading', { name: /Nguyen Ha Linh/i }),
    ).toBeInTheDocument()

    const dl = container.querySelector('dl')
    expect(dl).toBeInTheDocument()

    const terms = Array.from(dl.querySelectorAll('dt')).map((el) =>
      el.textContent.trim(),
    )
    const descriptions = Array.from(dl.querySelectorAll('dd')).map((el) =>
      el.textContent.trim(),
    )

    expect(terms.length).toBeGreaterThanOrEqual(3)
    expect(descriptions.some((d) => d.includes('Lead Full-Stack Engineer (UIT - 24520963)'))).toBe(true)
    expect(descriptions.some((d) => d.includes('UIT_S3T'))).toBe(true)
  })

  it('renders an explicit 404 boundary <div role="alert"> when id does not exist', () => {
    renderPeopleRoute('/sprint1/99999999')

    const alert = screen.getByRole('alert')
    expect(alert.tagName).toBe('DIV')
    expect(alert).toHaveTextContent(/404|not found|không tìm thấy/i)
  })
})
