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
- [x] Cấu hình `BrowserRouter`, `Routes`, `Route` với React Router v7 và `React.lazy()` + `<Suspense fallback={<Skeleton />}>`.
- [x] Tạo `src/data/people.js` (thành viên đầu tiên `24520963` — `Nguyen Ha Linh`), `PeopleLayout.jsx` (`NavLink`, `<Outlet />`), `PersonDetail.jsx` (`useParams()`, `<dl>/<dt>/<dd>`, 404 guard `<div role="alert">`).
- [x] Viết test Vitest & xác nhận `npm run build` pass (`feat(sprint1): ...`).

### Phase 2: Sprint 2 — Reusable Form Controls & Client-Side State
- [x] Xây dựng `FormContext.jsx`, `InputField.jsx` (`useId()`, `aria-invalid`, `aria-describedby`, `role="alert"`, `{...props}` forwarding), `ShowData.jsx` (`<dl>/<dt>/<dd>`).
- [x] Xây dựng `SimpleForm.jsx` với synchronous validation + cross-field password confirmation (zero `useEffect`).
- [x] Viết unit test bằng Vitest + React Testing Library, kiểm tra ESLint & build (`feat(sprint2): ...`).

### Phase 3: Sprint 3 — Forum Messages SPA + Express/Mongoose 8 API
- [x] Backend `server/server.js`: Bật `cors()`, `express.json()`, implement `GET /api/messages/:forum` và `POST /api/messages/:forum` (`'nasa'`, `'esports-tribunal'`, `'notNasa'`).
- [x] Frontend: `useForumMessages.js` dùng `AbortController` + `if (!controller.signal.aborted)` trong `try`/`catch`/`finally` + `postMessage`; `ForumChannelPage.jsx` dùng `<dl>` + `<Fragment key={msg.id}>`.
- [x] Viết unit test Vitest cho `AbortController` & `postMessage`, kiểm tra build (`feat(sprint3): ...`).

### Phase 4: Homework 1 — Photo & Evidence Gallery SPA
- [x] Tạo `src/data/galleryPhotos.js` (`curatedBy: 'Nguyen Ha Linh (24520963)'`).
- [x] Implement `PhotoGalleryLayout.jsx` với `useSearchParams()` cho `category` + `photoId`, native `<dialog>` (check `!dialog.open`, đóng modal chỉ xóa `photoId` giữ nguyên `category`), WCAG 2.2 AA (`aria-label`, `Esc`, `width`/`height`).
- [x] Viết test Vitest, kiểm tra ESLint & build (`feat(hw1): ...`).

### Phase 5: Homework 2 — "Hẹn Hò Nhưng Không Yêu" Card-Swipe Deck + Mongoose 8
- [x] Backend: `Profile.js`, `Swipe.js` (Mongoose 8), `GET /api/profiles` (`.lean()`) và `POST /api/swipe` (`async/await` + `try/catch`, `connectDatabase()` kiểm tra `MONGODB_URI`).
- [x] Frontend: `SwipeDeck.jsx` với Keyboard (`ArrowLeft`, `ArrowRight`, `ArrowUp`, `Backspace`), Pointer (`±50px`, guard `if (!startPos) return;`), LIFO Undo Stack (`history` single source of truth) và Asymmetric Score derived state.
- [x] Viết test Vitest, kiểm tra ESLint & build (`feat(hw2): ...`).

### Phase 6: Homework 3 — Esports Fair-Play Appeal Tribunal (Himass & TanVuu)
- [x] Tạo `src/data/tribunalCases.js` (`himass`, `tanvuu`), `useAppealSlaTimer.js` (zero-drift `deadlineMs - Date.now()` + `visibilitychange`), `FairPlayAppealPortal.jsx` (`/dossier/:playerID`, `useMemo` Disproportionality Matrix, tái sử dụng `FormContext`/`InputField`).
- [x] Viết test Vitest cho `useAppealSlaTimer` & `FairPlayAppealPortal` (bao gồm 404 guard), kiểm tra ESLint & build (`feat(hw3): ...`).

### Phase 7: Final Verification & Audit
- [x] Chạy `npx vitest run`, `npm run lint`, `npx eslint .`, và `npm run build` toàn bộ dự án.
- [x] Cập nhật `TASK_DECOMPOSITION.md` và hoàn thiện `AI_FAILURE_AUDIT.md` (`docs(audit): ...`).
