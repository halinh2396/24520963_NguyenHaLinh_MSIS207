# AI Failure & Bug Audit Log — Lab 4

- **Sinh viên:** Nguyễn Hà Linh (`24520963`)
- **Mục đích:** Ghi nhận các bẫy code do AI sinh ra (Slide 29) và các lỗi thực tế phát hiện trong slide/quá trình triển khai để phòng tránh và kiểm chứng.

---

## 1. Danh sách Bẫy AI & Lỗi đã nhận diện từ Slide

| ID | Vị trí / Thành phần | Mô tả lỗi / Bẫy AI | Tác hại | Cách khắc phục chuẩn | Trạng thái |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **AUD-01** | `InputField` component | Thiếu `{...props}` spreading trên `<input>` (Slide) | Không truyền được `placeholder`, `required`, `disabled`, `aria-*`, `onBlur`, `type` từ component cha | Luôn nhận `...props` và spread `<input id={id} {...props} />` | Tracked |
| **AUD-02** | `server/index.js` (`server.js`) | Thiếu `app.use(express.json())` trước khi định nghĩa route `POST` | `req.body` bị `undefined` khi client gửi JSON payload | Khai báo `app.use(express.json())` ngay sau `cors()` | Tracked |
| **AUD-03** | HW1 `<dialog>` Gallery | Đóng modal gọi `setSearchParams({})` | Xóa sạch toàn bộ query params (`category`, `q`, `page`) đang lọc trên URL | Copy `searchParams` hiện tại (`const next = new URLSearchParams(searchParams)`), chỉ `next.delete('item')`, rồi `setSearchParams(next)` | Tracked |
| **AUD-04** | HW2 `SwipeDeck` | Thiếu guard kiểm tra `startPos` (`startPos === null` / chưa `pointerdown`) khi `pointermove` hoặc `pointerup` | Gây lỗi `Cannot read properties of null` hoặc tính sai delta `dx` khi rê chuột bình thường | Guard `if (!startPos) return;` ở đầu `handlePointerMove` và `handlePointerUp` | Tracked |
| **AUD-05** | React Router v5 Legacy (Slide 29) | AI sinh `<Switch>`, `<Redirect>`, `exact`, `activeClassName` | Crash hoặc không hoạt động trên `react-router` v7 | Dùng `<Routes>`, `<Route>`, `<Navigate replace />`, `<NavLink className={({ isActive }) => ...}>` | Tracked |
| **AUD-06** | `useEffect` Fetch Race Condition | AI dùng boolean `let didCancel = false` thay vì `AbortController` | Không hủy HTTP request đang chạy khi unmount hoặc đổi `:forum`, gây memory leak / warning | Dùng `const controller = new AbortController()`, truyền `signal: controller.signal` vào `fetch`, gọi `controller.abort()` trong cleanup | Tracked |
| **AUD-07** | Mongoose 5 Legacy & Hardcoded URI | AI viết `mongoose.connect('mongodb://localhost:27017/...', { useNewUrlParser: true, useUnifiedTopology: true })` | Mongoose 8 báo lỗi deprecated options và lộ/hardcode connection string | Dùng `mongoose.connect(process.env.MONGODB_URI)` với `dotenv` | Tracked |
| **AUD-08** | React 19 `defaultProps` & a11y | AI dùng `Component.defaultProps` hoặc `<button><Icon /></button>` thiếu `aria-label` | React 19 bỏ `defaultProps` cho function component; icon button vi phạm accessibility | Dùng ES6 default parameters và thêm `aria-label` cho mọi icon-only button | Tracked |

---

## 2. Nhật ký kiểm chứng bổ sung (Runtime / Testing)

> Ghi thêm các lỗi phát sinh mới trong quá trình code và test từng Sprint / Homework theo mẫu bên dưới:

```markdown
### [AUD-XX] Tiêu đề lỗi ngắn gọn
- **Sprint/HW:** ...
- **Triệu chứng:** ...
- **Nguyên nhân gốc (Root Cause):** ...
- **Cách sửa & Test xác nhận:** ...
```
