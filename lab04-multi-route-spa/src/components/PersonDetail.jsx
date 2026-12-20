import { useParams } from 'react-router'
import { people } from '../data/people.js'

export default function PersonDetail() {
  const { id } = useParams()
  const person = people.find((member) => member.id === id)

  if (!person) {
    return (
      <div role="alert" className="alert-404">
        <h3>404 — Không tìm thấy thành viên</h3>
        <p>
          Không có hồ sơ nào khớp với mã <code>{id}</code>. Vui lòng chọn một
          thành viên từ danh sách bên trái.
        </p>
      </div>
    )
  }

  return (
    <article className="person-detail-card">
      <header className="person-detail-header">
        <h2>{person.name}</h2>
        <span className="team-badge">{person.team}</span>
      </header>

      <dl className="person-dl">
        <dt>MSSV / ID</dt>
        <dd>{person.id}</dd>

        <dt>Vai trò</dt>
        <dd>{person.role}</dd>

        <dt>Nhóm</dt>
        <dd>{person.team}</dd>

        <dt>Giới thiệu</dt>
        <dd>{person.bio}</dd>
      </dl>
    </article>
  )
}
