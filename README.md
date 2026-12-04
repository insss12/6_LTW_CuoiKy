# Bếp Nhà – Sổ tay công thức nấu ăn (Đề 3, Lập trình Web)

Ứng dụng web full-stack: React (Vite) + Node.js/Express + MongoDB.

## Cần cài trước
Node.js, npm, Git, VS Code và MongoDB (cài trên máy hoặc dùng MongoDB Atlas).

## Cài đặt và chạy

### 1. Server
```
cd server
npm install
```
Tạo file `.env` từ file mẫu rồi sửa lại `MONGODB_URI` và `JWT_SECRET`:
```
copy .env.example .env        (Windows)
cp .env.example .env          (macOS/Linux)
```
Nạp dữ liệu ban đầu (loại món, tài khoản demo, 8 công thức mẫu), sau đó chạy server:
```
npm run seed
npm run dev
```
Server chạy tại http://localhost:5000 (kiểm tra: http://localhost:5000/api/health).

### 2. Client
```
cd client
npm install
npm run dev
```
Client chạy tại http://localhost:5173.

## Tài khoản demo
Được tạo bởi `npm run seed`:

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Admin | admin@bepnha.com | Admin@123 |
| Thành viên | member@bepnha.com | Member@123 |
| Khách | không cần đăng nhập | |

## Các lệnh của server
| Lệnh | Tác dụng |
|---|---|
| `npm run seed` | Thêm những dữ liệu còn thiếu. Chạy nhiều lần vẫn an toàn, không ghi đè bản đã chỉnh sửa |
| `npm run seed -- --reset` | Xóa và nạp lại 8 công thức mẫu (không đụng tới món do người dùng đăng) |
| `npm run recalc:ratings` | Tính lại điểm sao trung bình và số lượt đánh giá của mọi công thức từ các nhận xét đang hiển thị |
| `npm run approve:pending-reviews` | Chỉ cần nếu database có nhận xét ở trạng thái `pending` từ bản cũ: chuyển thành `approved` rồi tính lại điểm sao |
| `node src/scripts/createAdmin.js <email> <mật khẩu> [tên]` | Tạo hoặc nâng một tài khoản lên Admin |

## API công thức (đã có)
| Method | URL | Ai gọi được | Ghi chú |
|---|---|---|---|
| GET | /api/recipes | Khách | Chỉ món đã duyệt. Tham số: `q`, `ingredients` (nhiều nguyên liệu ngăn cách bằng dấu phẩy, món khớp nhiều nhất hiện trước, kèm `matchCount`), `category`, `difficulty`, `maxTime`, `sort`, `page`, `limit` |
| GET | /api/recipes/:id | Khách | Món chưa duyệt chỉ chủ sở hữu/Admin xem được |
| GET | /api/recipes/mine | Thành viên | Công thức của mình, mọi trạng thái |
| POST | /api/recipes | Thành viên | Thành viên đăng thì chờ duyệt, Admin đăng thì hiện luôn |
| PUT | /api/recipes/:id | Chủ sở hữu, Admin | Thành viên sửa xong phải được duyệt lại |
| DELETE | /api/recipes/:id | Chủ sở hữu, Admin | |
| GET | /api/categories | Khách | Danh sách loại món |
| GET | /api/admin/recipes?status= | Admin | `pending` (mặc định), `approved`, `rejected` |
| PATCH | /api/admin/recipes/:id/approve | Admin | Duyệt |
| PATCH | /api/admin/recipes/:id/reject | Admin | Từ chối, body: `{ "reason": "..." }` |
| GET | /api/admin/categories | Admin | Mọi loại món (cả loại đang ẩn) kèm số công thức đang dùng |
| POST | /api/admin/categories | Admin | Thêm loại món, body: `{ "name": "...", "description": "..." }` (trùng tên: 409) |
| PUT | /api/admin/categories/:id | Admin | Sửa tên, mô tả, ẩn/hiện (`isActive`) |
| DELETE | /api/admin/categories/:id | Admin | Xóa; nếu còn công thức dùng loại món này thì trả 409 |
| GET | /api/admin/stats/top-rated?limit= | Admin | Món được đánh giá cao nhất (Aggregation trên nhận xét đã duyệt) |

## Yêu thích, đánh giá, lượt xem
`:recipeKey` nhận **`_id` của công thức** hoặc mã cũ của món mẫu (ví dụ `mau-1`). Chỉ công thức đã được duyệt mới có thể thích, đánh giá, đếm lượt xem.

| Method | URL | Ai gọi được | Ghi chú |
|---|---|---|---|
| GET | /api/favorites/mine | Thành viên | Danh sách món đã thích, mới nhất trước |
| GET | /api/favorites/:recipeKey | Khách | Số lượt thích |
| GET | /api/favorites/:recipeKey/me | Thành viên | Mình đã thích chưa |
| PUT | /api/favorites/:recipeKey | Thành viên | Thích (201 nếu mới, 200 nếu đã thích) |
| DELETE | /api/favorites/:recipeKey | Thành viên | Bỏ thích |
| GET | /api/reviews/:recipeKey | Khách | Các nhận xét đang hiển thị (không gồm nhận xét đã bị ẩn), kèm điểm trung bình |
| GET | /api/reviews/:recipeKey/mine | Thành viên | Nhận xét của mình |
| POST | /api/reviews/:recipeKey | Thành viên | Body `{ rating (1–5), comment (3–500 ký tự) }`. Hiện ngay và cập nhật điểm sao của món. Mỗi người 1 lần/món: gửi lần 2 trả 409 |
| PUT | /api/reviews/:recipeKey | Thành viên | Sửa nhận xét của mình (không phải đánh giá thêm lần nữa); điểm sao được tính lại. Nhận xét đã bị Admin ẩn thì sửa xong vẫn bị ẩn |
| DELETE | /api/reviews/:recipeKey | Thành viên | Xóa nhận xét của mình |
| GET | /api/admin/reviews?status= | Admin | `approved` (mặc định, đang hiển thị), `hidden` (đã ẩn), `pending` (chỉ dữ liệu cũ) |
| PATCH | /api/admin/reviews/:id/approve | Admin | Bỏ ẩn, cho hiển thị lại |
| PATCH | /api/admin/reviews/:id/hide | Admin | Ẩn nhận xét vi phạm (không tính vào điểm sao) |
| DELETE | /api/admin/reviews/:id | Admin | Xóa |
| GET | /api/views/:recipeKey | Khách | Số lượt xem |
| POST | /api/views/:recipeKey | Khách | Ghi nhận lượt xem, body `{ visitorId, sessionId }` |

## Thực đơn tuần
Thực đơn là dữ liệu riêng của từng người: mọi API cần đăng nhập và chỉ đọc/ghi thực đơn của chính mình. `:weekStart` là ngày thứ Hai của tuần, dạng `YYYY-MM-DD`. Khách chưa đăng nhập vẫn lập được thực đơn, lưu tạm trên trình duyệt (localStorage); danh sách đi chợ do client gộp từ nguyên liệu các món trong tuần.

| Method | URL | Ai gọi được | Ghi chú |
|---|---|---|---|
| GET | /api/meal-plans/:weekStart | Thành viên | Thực đơn của tuần (7 ngày × 3 bữa), kèm nguyên liệu từng món. 400 nếu ngày không phải thứ Hai |
| PUT | /api/meal-plans/:weekStart/meals | Thành viên | Body `{ date, mealType, recipeId }`, `mealType`: `breakfast` / `lunch` / `dinner`. Chỉ chọn được món đã duyệt hoặc món của mình (không thì 404); ô đã có món thì được thay |
| DELETE | /api/meal-plans/:weekStart/meals/:date/:mealType | Thành viên | Bỏ món khỏi một ô |
| DELETE | /api/meal-plans/:weekStart | Thành viên | Xóa toàn bộ thực đơn của tuần |

## Tải ảnh lên
| Method | URL | Ai gọi được | Ghi chú |
|---|---|---|---|
| POST | /api/uploads/recipe-image | Thành viên | `multipart/form-data`, một file ở trường `image`. Chỉ nhận JPG, PNG, WEBP, tối đa 2MB (server kiểm tra cả nội dung file, không chỉ đuôi); sai định dạng hoặc quá dung lượng trả 400. Trả về đường dẫn ảnh dạng `/uploads/recipes/...` |

## Mã trạng thái thường gặp
`200` thành công · `201` tạo mới · `400` dữ liệu không hợp lệ · `401` chưa đăng nhập hoặc token sai/hết hạn · `403` không đủ quyền (ví dụ sửa công thức của người khác) · `404` không tìm thấy · `409` trùng dữ liệu (email đã đăng ký, đánh giá lần 2, loại món trùng tên) · `500` lỗi máy chủ.

## Chuyển dữ liệu cũ (chỉ cần nếu database đã có review/tim/lượt xem từ phiên bản trước)
Phiên bản cũ gắn review, tim và lượt xem với công thức bằng mã chuỗi (`recipeKey`). Phiên bản mới dùng tham chiếu `recipe` tới `_id` công thức. **Tắt server, rồi chạy theo thứ tự:**
```
npm run seed
npm run migrate:refs -- --dry-run     (chạy thử, chỉ báo cáo, không ghi gì)
npm run migrate:refs                  (chạy thật)
```
Script tự sao lưu trước khi sửa sang các collection `*_backup_step4`. Dữ liệu gắn với công thức không có trong database (ví dụ món chỉ lưu ở localStorage) không nối được nên bị gỡ khỏi collection chính, nhưng vẫn còn trong backup.
