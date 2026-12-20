import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { describe, expect, it } from 'vitest'
import FairPlayAppealPortal from '../FairPlayAppealPortal.jsx'

function renderDossier(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/dossier/:playerID" element={<FairPlayAppealPortal />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('HW3 — FairPlayAppealPortal (/dossier/:playerID)', () => {
  it('renders Himass dossier with derived Disproportionality Matrix and default auditor', () => {
    renderDossier('/dossier/himass')

    expect(
      screen.getByRole('heading', { name: /Himass \(Lê Văn Bảo\)/i }),
    ).toBeInTheDocument()
    expect(screen.getByTestId('disproportionality-ratio')).toHaveTextContent(
      '10.00x',
    )
    expect(screen.getByTestId('disproportionality-level')).toHaveTextContent(
      /CRITICAL/i,
    )
    expect(screen.getByLabelText(/Reviewer \/ Auditor/i)).toHaveValue(
      'Nguyen Ha Linh — MSSV: 24520963',
    )
  })

  it('renders TanVuu dossier cleanly', () => {
    renderDossier('/dossier/tanvuu')

    expect(
      screen.getByRole('heading', { name: /TanVuu \(Trần Tấn Vũ\)/i }),
    ).toBeInTheDocument()
    expect(screen.getByTestId('disproportionality-ratio')).toHaveTextContent(
      '3.50x',
    )
  })

  it('renders explicit 404 boundary <div role="alert"> for unknown playerID', () => {
    renderDossier('/dossier/unknown-player')

    const alert = screen.getByRole('alert')
    expect(alert.tagName).toBe('DIV')
    expect(alert).toHaveTextContent(/404|không tìm thấy/i)
  })
})
