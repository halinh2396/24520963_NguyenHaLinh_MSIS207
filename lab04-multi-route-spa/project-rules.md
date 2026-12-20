# Project Rules & Governance — MSIS207 Lab 4

- **Sinh viên:** Nguyễn Hà Linh
- **MSSV:** `24520963`
- **Đơn vị:** UIT (VNUHCM) — Môn: Phát triển ứng dụng web (MSIS207)
- **Dự án:** `lab04-multi-route-spa` (React 19 + React Router v7 + Express + Mongoose 8)

---

## 1. Banned Patterns (Tuyệt đối cấm)

| Hạng mục | Pattern bị cấm (Banned) | Chuẩn bắt buộc (Required) |
| :--- | :--- | :--- |
| **React Router v5** | `<Switch>`, `<Redirect>`, `exact`, `activeClassName`, `useHistory` | React Router v7 (`react-router`): `<Routes>`, `<Route>`, `<Navigate>`, `<NavLink className={({ isActive }) => ...}>`, `useNavigate` |
| **Derived State / Validation** | Dùng `useEffect` để tính derived state hoặc validate form | Tính trực tiếp trong render (derived state) hoặc trong event handler |
| **Async Fetch Cleanup** | Dùng boolean flag `let didCancel = false` | Dùng `AbortController` (`controller.abort()` trong cleanup của `useEffect`, truyền `signal` vào `fetch`) |
| **Database Connection** | Hardcode `MONGODB_URI` trong source code | Đọc từ `process.env.MONGODB_URI` qua `dotenv` (xem `.env.example`) |
| **Mongoose 5 Legacy** | Callback `(err, doc) => {}`, options `useNewUrlParser: true`, `useUnifiedTopology: true` | Mongoose `^8.x` `async/await` Promises, `mongoose.connect(process.env.MONGODB_URI)` không truyền deprecated options |
| **React 19 Deprecated** | `Component.defaultProps = { ... }` | Dùng ES6 default parameters trong function signature: `({ label = '' }) => ...` |
| **Accessibility (a11y)** | Icon-only `<button>` không có label | Luôn có `aria-label="..."` hoặc text hiển thị rõ ràng; giữ `{...props}` khi bọc input |

---

## 2. Unified API Contract

### A. Sprint 3 — Forum Messages (`/api/messages/:forum`)

- **`GET /api/messages/:forum`**
  - **Params:** `forum` (e.g. `general`, `react`, `backend`)
  - **Response `200 OK`:**
    ```json
    {
      "forum": "general",
      "messages": [
        {
          "_id": "...",
          "forum": "general",
          "author": "Nguyen Ha Linh",
          "body": "Hello!",
          "createdAt": "2026-12-21T00:00:00.000Z"
        }
      ]
    }
    ```
- **`POST /api/messages/:forum`**
  - **Request Body:** `{ "author": "string", "body": "string" }` (yêu cầu middleware `express.json()`)
  - **Validation:** Trả `400 Bad Request` nếu thiếu `author` hoặc `body` rỗng.
  - **Response `201 Created`:** Trả về document message vừa tạo.

### B. Homework 2 — "Hẹn Hò Nhưng Không Yêu" (`/api/profiles`, `/api/swipe`)

- **`GET /api/profiles`**
  - **Query (tùy chọn):** `?status=pending` hoặc lọc các profile chưa được swipe.
  - **Response `200 OK`:**
    ```json
    {
      "profiles": [
        {
          "_id": "...",
          "name": "Minh Anh",
          "age": 21,
          "bio": "...",
          "avatar": "...",
          "tags": ["Coding", "Coffee"],
          "status": "pending"
        }
      ]
    }
    ```
- **`POST /api/swipe`**
  - **Request Body:** `{ "profileId": "ObjectId", "action": "like" | "pass" }`
  - **Validation:** `action` chỉ nhận `"like"` hoặc `"pass"`; trả `400` nếu không hợp lệ, `404` nếu không tìm thấy `profileId`.
  - **Response `200 OK`:**
    ```json
    {
      "profileId": "...",
      "action": "like",
      "matched": true,
      "profile": { ... }
    }
    ```

---

## 3. Coding & Git Conventions

- **Component & File Structure:** Mọi component reusable giữ `{...props}` forwarding; dùng semantic HTML (`<main>`, `<nav>`, `<dialog>`, `<article>`).
- **Environment:** Không commit `.env`, `node_modules/`, `dist/`. Mọi biến môi trường mới phải cập nhật vào `.env.example`.
- **Atomic Commits:** Mỗi task/sprint/homework được verify (`npm run build`, test/lint) trước khi commit riêng biệt theo Conventional Commits (`feat(lab4): ...`, `fix(lab4): ...`, `docs(lab4): ...`).
