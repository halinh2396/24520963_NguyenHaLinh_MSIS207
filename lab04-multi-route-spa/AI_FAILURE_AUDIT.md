# AI Failure & Bug Audit Log — Lab 4

- **Sinh viên:** Nguyễn Hà Linh (`24520963`)
- **Môn học:** MSIS207 — Phát triển ứng dụng web
- **Mục đích:** Tổng hợp toàn bộ các bẫy code do AI sinh ra (Slide 29), lỗi trong slide bài giảng và cách phòng tránh/khắc phục đã được kiểm chứng bằng Vitest, ESLint và `vite build` trong `lab04-multi-route-spa/`.

---

## 1. Bảng Audit các Bẫy AI & Lỗi Slide đã khắc phục

| ID | Thành phần / Slide | Bẫy AI / Lỗi gốc | Tác hại | Giải pháp đã áp dụng & Kiểm chứng | Trạng thái |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **AUD-01** | **React Router v5 vs v7** (`App.jsx`, `PeopleLayout.jsx`) | AI sinh `<Switch>`, `<Redirect>`, `exact`, `activeClassName` theo v5 | Crash hoặc mất active styling trên `react-router` v7 | Dùng `<Routes>`, `<Route>`, `<Navigate replace />`, `<NavLink className={({ isActive }) => ...}>` và `<Outlet />`. Kiểm chứng qua `People.test.jsx` (3/3 pass). | Resolved |
| **AUD-02** | **`useEffect` validation waterfall** (`SimpleForm.jsx`, `FairPlayAppealPortal.jsx`) | Dùng `useEffect` để validate form hoặc tính `isValid` | Gây thêm 1 render thừa (waterfall) và trễ trạng thái disabled của nút submit | Tính `errors` và `isValid` đồng bộ trực tiếp trong render pass (zero `useEffect`). Kiểm chứng qua `SimpleForm.test.jsx`. | Resolved |
| **AUD-03** | **`InputField` trên Slide 24** (`InputField.jsx`) | Thiếu `{...props}` spreading trên `<input>` | Component cha không truyền được `value`, `onChange`, `type`, `placeholder`, `disabled` | Spread đầy đủ `{...props}` vào `<input id={inputId} ... {...props} />` kèm `useId()`, `aria-invalid`, `aria-describedby`, `role="alert"`. Kiểm chứng qua `SimpleForm.test.jsx`. | Resolved |
| **AUD-04** | **`server.js` trên Slide 26** (`server/server.js`) | Thiếu `app.use(express.json())` và lệch route `/api/forums` vs `/api/messages` | `req.body` bị `undefined` khi `POST`, frontend gọi sai endpoint gây 404 | Thêm `app.use(express.json())` ngay sau `cors()` và chốt API contract thống nhất `/api/messages/:forum` trong `project-rules.md`, `server.js`, `useForumMessages.js`. | Resolved |
| **AUD-05** | **`didCancel` boolean vs `AbortController`** (`useForumMessages.js`) | Dùng `let didCancel = false` trong `useEffect` | Không hủy HTTP request đang bay khi unmount hoặc đổi `forumId` | Dùng `new AbortController()`, truyền `signal: controller.signal` vào `fetch`, guard `if (!controller.signal.aborted)` trong `try`, `catch`, `finally` và gọi `controller.abort()` trong cleanup. Kiểm chứng qua `useForumMessages.test.js` (2/2 pass). | Resolved |
| **AUD-06** | **`PhotoGalleryLayout` `<dialog>`** (`PhotoGalleryLayout.jsx`, Slide 29) | Đóng modal gọi `setSearchParams({})` và gọi `showModal()` không guard `open` | Mất sạch `category` filter trên URL khi đóng ảnh; lỗi `InvalidStateError` nếu dialog đã mở | Clone `new URLSearchParams(searchParams)`, chỉ `next.delete('photoId')` để giữ nguyên `category`; kiểm tra `!dialog.open` trước `showModal()`. Kiểm chứng qua `PhotoGalleryLayout.test.jsx` (2/2 pass). | Resolved |
| **AUD-07** | **`SwipeDeck` `startPos` & state** (`SwipeDeck.jsx`, Slide 30) | Thiếu guard `if (!startPos) return;` ở `handlePointerUp` và tách rời `score`/`currentIndex` khỏi `history` | Lỗi null reference khi `pointerUp` không có `pointerDown`; lệch điểm khi Undo | Guard `if (!startPos) return;` + `setStartPos(null)`; dùng `history` làm single source of truth (`currentIndex = history.length`, `score = history.reduce(...)`). Kiểm chứng qua `SwipeDeck.test.jsx` (2/2 pass). | Resolved |
| **AUD-08** | **`useAppealSlaTimer` tab-drift** (`useAppealSlaTimer.js`, Slide 32) | Đếm lùi mù `setRemaining(r => r - 1)` mỗi giây | Browser throttle `setInterval` khi tab ẩn làm đồng hồ SLA bị trễ (drift) | Tính theo hiệu số đồng hồ hệ thống `Math.max(0, deadlineMs - Date.now())` và lắng nghe `document.addEventListener('visibilitychange', ...)` để resync ngay khi tab `visible`. Kiểm chứng qua `useAppealSlaTimer.test.js` (pass). | Resolved |
| **AUD-09** | **Mongoose 8 Legacy Options** (`server/server.js`, `server/models/*`) | Hardcode `MONGODB_URI`, dùng `useNewUrlParser`, `useUnifiedTopology`, callback `.exec((err, doc) => ...)` | Lỗi deprecated options hoặc crash trên Mongoose 8; lộ secret trong repo | Đọc `process.env.MONGODB_URI` qua `dotenv` (guard `if (!process.env.MONGODB_URI) throw new Error(...)`), gọi `await mongoose.connect(process.env.MONGODB_URI)` không options cũ, dùng `async/await` + `.lean()`. | Resolved |

---

## 2. Kết quả Kiểm chứng Cuối cùng (Final Verification)

- **Vitest (`npx vitest run`):** 7/7 test files, 15/15 tests passed.
- **Linter (`npm run lint` / `npx eslint .`):** 0 errors, 0 warnings.
- **Production Build (`npm run build`):** `vite build` thành công, tách chunk `React.lazy()` sạch sẽ, không lỗi.
- **Security / Git Hygiene:** `.env` được chặn bởi `.gitignore`, chỉ commit `.env.example`.
