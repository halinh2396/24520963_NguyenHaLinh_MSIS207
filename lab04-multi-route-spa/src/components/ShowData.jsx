import { useFormContext } from '../context/FormContext.jsx'

export default function ShowData() {
  const { submittedData, resetForm } = useFormContext()

  if (!submittedData) {
    return (
      <section className="show-data-card" aria-live="polite">
        <h3>Dữ liệu đã gửi</h3>
        <p className="muted-text">
          Chưa có dữ liệu. Vui lòng hoàn tất biểu mẫu và nhấn Gửi thông tin.
        </p>
      </section>
    )
  }

  return (
    <section className="show-data-card" aria-live="polite">
      <div className="show-data-header">
        <h3>Dữ liệu đã gửi</h3>
        <button type="button" className="btn-secondary" onClick={resetForm}>
          Xóa kết quả
        </button>
      </div>
      <dl className="submitted-data">
        <dt>Họ và tên</dt>
        <dd>{submittedData.fullName}</dd>

        <dt>Email</dt>
        <dd>{submittedData.email}</dd>

        <dt>Trạng thái xác thực</dt>
        <dd>{submittedData.status}</dd>

        <dt>Thời gian gửi</dt>
        <dd>{submittedData.submittedAt}</dd>
      </dl>
    </section>
  )
}
