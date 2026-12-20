import { useMemo, useState } from 'react'
import { NavLink, useParams } from 'react-router'
import InputField from '../components/InputField.jsx'
import { FormProvider, useFormContext } from '../context/FormContext.jsx'
import { tribunalCases } from '../data/tribunalCases.js'
import { useAppealSlaTimer } from '../hooks/useAppealSlaTimer.js'

function computeMatrix(dossier) {
  if (!dossier) return null

  const ratioValue =
    dossier.imposedPenaltyHours / dossier.baselinePrecedentHours
  let level = 'PROPORTIONATE'
  if (ratioValue >= 5) {
    level = 'CRITICAL'
  } else if (ratioValue >= 2) {
    level = 'MODERATE'
  }

  return {
    ratioText: `${ratioValue.toFixed(2)}x`,
    level,
    recommendedHours: Math.max(
      dossier.baselinePrecedentHours,
      Math.round(dossier.imposedPenaltyHours / 4),
    ),
  }
}

function validateAppeal(values) {
  const errors = {}
  if (!values.auditor.trim()) {
    errors.auditor = 'Vui lòng nhập tên Reviewer / Auditor.'
  }
  if (values.appealReason.trim().length < 10) {
    errors.appealReason = 'Lý do kháng cáo cần ít nhất 10 ký tự.'
  }
  return errors
}

function AppealFormPanel({ dossier }) {
  const { submittedData, submitForm } = useFormContext()
  const [values, setValues] = useState({
    auditor: 'Nguyen Ha Linh — MSSV: 24520963',
    appealReason: '',
    verdictNote: 'Đề xuất giảm án theo án lệ và telemetry thực tế',
  })

  // Synchronous validation in render pass (zero useEffect)
  const errors = validateAppeal(values)
  const isValid = Object.keys(errors).length === 0

  function handleChange(field) {
    return (event) => {
      const next = event.target.value
      setValues((prev) => ({ ...prev, [field]: next }))
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (!isValid) return
    submitForm({
      playerID: dossier.playerID,
      auditor: values.auditor.trim(),
      appealReason: values.appealReason.trim(),
      verdictNote: values.verdictNote.trim(),
      submittedAt: new Date().toLocaleString('vi-VN'),
    })
  }

  return (
    <div className="tribunal-form-wrap">
      <form className="simple-form" onSubmit={handleSubmit} noValidate>
        <h3>Biên bản Kháng cáo Fair-Play</h3>
        <InputField
          label="Reviewer / Auditor"
          name="auditor"
          value={values.auditor}
          onChange={handleChange('auditor')}
          error={errors.auditor}
        />
        <InputField
          label="Lý do kháng cáo"
          name="appealReason"
          value={values.appealReason}
          onChange={handleChange('appealReason')}
          placeholder="Nhập phân tích replay / bằng chứng kỹ thuật..."
          error={errors.appealReason}
        />
        <InputField
          label="Kiến nghị phán quyết"
          name="verdictNote"
          value={values.verdictNote}
          onChange={handleChange('verdictNote')}
        />
        <button type="submit" className="btn-primary" disabled={!isValid}>
          Nộp hồ sơ kháng cáo
        </button>
      </form>

      {submittedData && (
        <section className="show-data-card" aria-live="polite">
          <h3>Biên bản đã ghi nhận</h3>
          <dl className="submitted-data">
            <dt>Hồ sơ</dt>
            <dd>{submittedData.playerID}</dd>
            <dt>Reviewer / Auditor</dt>
            <dd>{submittedData.auditor}</dd>
            <dt>Lý do</dt>
            <dd>{submittedData.appealReason}</dd>
            <dt>Kiến nghị</dt>
            <dd>{submittedData.verdictNote}</dd>
            <dt>Thời gian</dt>
            <dd>{submittedData.submittedAt}</dd>
          </dl>
        </section>
      )}
    </div>
  )
}

export default function FairPlayAppealPortal() {
  const { playerID } = useParams()
  const dossierData = tribunalCases[playerID] || null

  const [portalOpenedAt] = useState(() => Date.now())
  const matrix = useMemo(() => computeMatrix(dossierData), [dossierData])
  const deadlineMs = useMemo(
    () => portalOpenedAt + (dossierData?.slaMinutes || 30) * 60_000,
    [portalOpenedAt, dossierData],
  )
  const sla = useAppealSlaTimer(deadlineMs)

  if (!dossierData) {
    return (
      <div role="alert" className="alert-404">
        <h2>404 — Không tìm thấy hồ sơ tuyển thủ</h2>
        <p>
          Mã hồ sơ <code>{playerID}</code> không tồn tại trong hệ thống
          Tribunal. Vui lòng chọn <strong>Himass</strong> hoặc{' '}
          <strong>TanVuu</strong>.
        </p>
      </div>
    )
  }

  return (
    <section
      className="tribunal-page"
      aria-label="Esports Fair-Play Appeal Tribunal"
    >
      <header className="tribunal-header">
        <div>
          <h2>HW3 — Esports Fair-Play Appeal Tribunal</h2>
          <p className="muted-text">{dossierData.tournament}</p>
        </div>

        <nav className="forum-tabs" aria-label="Chọn hồ sơ tuyển thủ">
          <NavLink
            to="/dossier/himass"
            className={({ isActive }) =>
              isActive ? 'nav-pill active' : 'nav-pill'
            }
          >
            Dossier: Himass
          </NavLink>
          <NavLink
            to="/dossier/tanvuu"
            className={({ isActive }) =>
              isActive ? 'nav-pill active' : 'nav-pill'
            }
          >
            Dossier: TanVuu
          </NavLink>
        </nav>
      </header>

      <div className="tribunal-grid">
        <article className="person-detail-card">
          <div className="person-detail-header">
            <h3>{dossierData.playerName}</h3>
            <span className="team-badge">{dossierData.team}</span>
          </div>
          <dl className="person-dl">
            <dt>Cáo buộc</dt>
            <dd>{dossierData.allegation}</dd>
            <dt>Án phạt hiện tại</dt>
            <dd>{dossierData.imposedPenaltyHours} giờ</dd>
            <dt>Án lệ chuẩn</dt>
            <dd>{dossierData.baselinePrecedentHours} giờ</dd>
            <dt>Bằng chứng kỹ thuật</dt>
            <dd>{dossierData.evidenceSummary}</dd>
          </dl>

          <div className="matrix-box">
            <h4>Disproportionality Derived Matrix</h4>
            <dl className="person-dl">
              <dt>Tỉ lệ chênh lệch</dt>
              <dd data-testid="disproportionality-ratio">{matrix.ratioText}</dd>
              <dt>Mức độ bất cân xứng</dt>
              <dd data-testid="disproportionality-level">{matrix.level}</dd>
              <dt>Mức án đề xuất</dt>
              <dd>{matrix.recommendedHours} giờ</dd>
              <dt>SLA phản hồi còn lại</dt>
              <dd data-testid="sla-countdown">
                {sla.isExpired ? 'Đã hết hạn SLA' : sla.formatted}
              </dd>
            </dl>
          </div>
        </article>

        <FormProvider key={dossierData.playerID}>
          <AppealFormPanel dossier={dossierData} />
        </FormProvider>
      </div>
    </section>
  )
}
