import { Suspense, lazy } from 'react'
import { BrowserRouter, NavLink, Navigate, Route, Routes } from 'react-router'
import Skeleton from './components/Skeleton.jsx'
import './App.css'

const PeopleLayout = lazy(() => import('./components/PeopleLayout.jsx'))
const PersonDetail = lazy(() => import('./components/PersonDetail.jsx'))

function ModulePlaceholder({ title, description }) {
  return (
    <section className="placeholder-card">
      <h2>{title}</h2>
      <p>{description}</p>
    </section>
  )
}

const navItems = [
  { to: '/sprint1', label: 'Sprint 1: Directory' },
  { to: '/sprint2', label: 'Sprint 2: Forms' },
  { to: '/sprint3', label: 'Sprint 3: Forum API' },
  { to: '/gallery', label: 'HW1: Gallery' },
  { to: '/swipe', label: 'HW2: SwipeDeck' },
  { to: '/tribunal', label: 'HW3: Tribunal' },
]

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <header className="app-header">
          <div className="brand">
            <strong>MSIS207 Lab 4 SPA</strong>
            <span>Nguyen Ha Linh (24520963)</span>
          </div>
          <nav className="main-nav" aria-label="Điều hướng chính Lab 4">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  isActive ? 'nav-pill active' : 'nav-pill'
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </header>

        <main className="app-main">
          <Suspense
            fallback={<Skeleton aria-busy="true" aria-live="polite" />}
          >
            <Routes>
              <Route
                path="/"
                element={<Navigate to="/sprint1/24520963" replace />}
              />
              <Route path="/sprint1" element={<PeopleLayout />}>
                <Route
                  index
                  element={<Navigate to="24520963" replace />}
                />
                <Route path=":id" element={<PersonDetail />} />
              </Route>
              <Route
                path="/sprint2"
                element={
                  <ModulePlaceholder
                    title="Sprint 2 — Reusable Form Controls"
                    description="Module đang được phát triển ở Sprint 2."
                  />
                }
              />
              <Route
                path="/sprint3"
                element={
                  <ModulePlaceholder
                    title="Sprint 3 — Forum Messages API"
                    description="Module đang được phát triển ở Sprint 3."
                  />
                }
              />
              <Route
                path="/gallery"
                element={
                  <ModulePlaceholder
                    title="HW1 — Photo & Evidence Gallery SPA"
                    description="Module đang được phát triển ở Homework 1."
                  />
                }
              />
              <Route
                path="/swipe"
                element={
                  <ModulePlaceholder
                    title="HW2 — Hẹn Hò Nhưng Không Yêu (SwipeDeck)"
                    description="Module đang được phát triển ở Homework 2."
                  />
                }
              />
              <Route
                path="/tribunal"
                element={
                  <ModulePlaceholder
                    title="HW3 — Esports Fair-Play Appeal Tribunal"
                    description="Module đang được phát triển ở Homework 3."
                  />
                }
              />
              <Route
                path="*"
                element={
                  <div role="alert" className="alert-404">
                    <h2>404 — Trang không tồn tại</h2>
                    <p>Đường dẫn bạn truy cập không hợp lệ.</p>
                  </div>
                }
              />
            </Routes>
          </Suspense>
        </main>
      </div>
    </BrowserRouter>
  )
}
