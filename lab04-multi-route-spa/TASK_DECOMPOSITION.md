# Task Decomposition (WBS) — Lab 4 Multi-Route SPA

- **Sinh viên:** Nguyễn Hà Linh (`24520963`)
- **Môn học:** MSIS207 — Phát triển ứng dụng web

---

## Lưu ý quan trọng: Tránh bẫy đánh số lệch (Slide 19–21 vs Slide 30–33)

Trong bộ slide bài giảng Lab 4, thứ tự/ký hiệu giữa phần hướng dẫn thực hành giữa bài (**Slide 19–21**) và phần tổng kết/rubric cuối bài (**Slide 30–33**) có thể bị đánh số lệch nhau (ví dụ: phần tách API/MongoDB hoặc thứ tự các bài Homework/Sprint).

**Quy tắc chuẩn hóa áp dụng cho repo này:**
1. **Lấy tên module & chức năng làm chuẩn**, không dựa đơn thuần vào số thứ tự slide.
2. **Phân tách rõ 2 nhóm:**
   - **In-class Sprints (Sprint 1 → Sprint 3):** Xây dựng nền tảng Multi-route SPA, Form/Input reusable, và Forum Messages API (`/api/messages/:forum`).
   - **Homeworks (HW1 → HW3):** Các bài tập mở rộng độc lập theo từng route/domain cụ thể.
3. Mỗi đơn vị công việc phải tương ứng với ít nhất 1 **Atomic Commit** rõ ràng, có thể kiểm chứng độc lập bằng `npm run build` và Vitest.

---

## Work Breakdown Structure (WBS)

### Phase 0: Scaffold & Governance
- [x] Khởi tạo Vite + React 19 + React Router v7 + Vitest/ESLint (`init(lab4): ...`)
- [x] Thiết lập `server/` với Express, CORS, Mongoose 8, dotenv
- [x] Tạo `project-rules.md`, `TASK_DECOMPOSITION.md`, `AI_FAILURE_AUDIT.md`, `.env.example` (`docs(lab4): ...`)

### Phase 1: Sprint 1 — Multi-Route Layout & Navigation Shell
- Cấu hình `BrowserRouter`, `Routes`, `Route` với React Router v7.
- Tạo shared `Layout` (`<nav>` dùng `<NavLink className={({ isActive }) => ...}>`, `<Outlet />`, skip-to-content / accessible labels).
- Khai báo các route chính cho Sprints & Homeworks + fallback route `*` (404 Not Found).
- **Target Commit:** `feat(lab4): setup React Router v7 layout and navigation shell`

### Phase 2: Sprint 2 — Reusable Form Controls & Client-Side State
- Xây dựng `InputField` với `{...props}` forwarding, accessible `<label htmlFor>`, error message (`aria-describedby` / `aria-invalid`).
- Validation trực tiếp trong event handler / derived state (cấm `useEffect` cho validation).
- Viết unit test bằng Vitest + React Testing Library cho `InputField` và form validation.
- **Target Commit:** `feat(lab4): implement reusable InputField and form validation`

### Phase 3: Sprint 3 — Forum Messages SPA + Express/Mongoose 8 API
- Backend `server/`: Kết nối MongoDB qua `process.env.MONGODB_URI` (Mongoose 8 `async/await`), bật `express.json()` và `cors({ origin: process.env.CLIENT_ORIGIN })`.
- Tạo `Message` schema & endpoints `GET /api/messages/:forum`, `POST /api/messages/:forum`.
- Frontend: Fetch messages dùng `AbortController` trong `useEffect` cleanup; submit message mới và cập nhật UI.
- **Target Commit:** `feat(lab4): add forum messages API and AbortController fetch`

### Phase 4: Homework 1 — Photo & Evidence Gallery SPA
- Route `/gallery` với filter theo category/search lưu trên URL query params (`useSearchParams`).
- Xem chi tiết ảnh/chứng cứ bằng native `<dialog>` modal.
- **Guard bắt buộc:** Khi đóng `<dialog>`, cập nhật `searchParams` giữ nguyên filter hiện tại (không gọi `setSearchParams({})` làm mất filter).
- **Target Commit:** `feat(lab4): implement HW1 Photo & Evidence Gallery SPA`

### Phase 5: Homework 2 — "Hẹn Hò Nhưng Không Yêu" Card-Swipe Deck + Mongoose 8
- Backend: `Profile` schema & endpoints `GET /api/profiles`, `POST /api/swipe`.
- Frontend: `SwipeDeck` component hỗ trợ pointer/touch swipe (`startPos` guard để tránh lỗi khi click/release mà chưa drag) và nút Like / Pass có `aria-label`.
- Kết nối persistence xuống MongoDB qua `/api/swipe`.
- **Target Commit:** `feat(lab4): implement HW2 SwipeDeck and Mongoose 8 persistence`

### Phase 6: Homework 3 — Esports Fair-Play Appeal Tribunal (Himass & TanVuu)
- Route `/tribunal` mô phỏng quy trình kháng cáo Fair-Play (case study: Himass & TanVuu).
- Hiển thị hồ sơ vụ việc, bằng chứng, form nộp đơn kháng cáo / phán quyết với validation chuẩn React 19 + tests.
- **Target Commit:** `feat(lab4): implement HW3 Esports Fair-Play Appeal Tribunal`

### Phase 7: Final Verification & Audit
- Chạy `npm run build`, `npm test`, `npm run lint` toàn bộ dự án.
- Cập nhật `AI_FAILURE_AUDIT.md` với các lỗi/bẫy đã phát hiện và khắc phục trong quá trình làm bài.
- **Target Commit:** `chore(lab4): finalize tests, lint, and AI failure audit`
