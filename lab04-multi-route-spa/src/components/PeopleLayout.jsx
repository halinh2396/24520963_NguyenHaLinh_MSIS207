import { NavLink, Outlet } from 'react-router'
import { people } from '../data/people.js'

export default function PeopleLayout() {
  return (
    <section className="people-layout" aria-label="Team Directory">
      <aside className="people-sidebar">
        <h2>Thành viên nhóm ({people.length})</h2>
        <nav aria-label="Danh sách thành viên">
          <ul className="people-list">
            {people.map((person) => (
              <li key={person.id}>
                <NavLink
                  to={person.id}
                  className={({ isActive }) =>
                    isActive ? 'person-link active' : 'person-link'
                  }
                >
                  <span className="person-name">{person.name}</span>
                  <span className="person-id">{person.id}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      <div className="people-detail-pane">
        <Outlet />
      </div>
    </section>
  )
}
