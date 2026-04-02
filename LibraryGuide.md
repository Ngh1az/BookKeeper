# Hướng Dẫn Test Dự Án Quản Lý Thư Viện (Library Management System)

Dự án này được xây dựng sử dụng framework **NestJS** kết hợp cùng **MongoDB** (Mongoose) làm cơ sở dữ liệu. Dưới đây là kiến trúc và tài liệu hướng dẫn kiểm thử chi tiết.

## 1. Cấu Trúc Dự Án (Data Structure)

### Users Collection
| Thuộc tính | Kiểu dữ liệu | Ý nghĩa |
| :--- | :--- | :--- |
| `_id` | ObjectId (string) | Định danh user |
| `username` | string | Tên đăng nhập (Unique) |
| `password` | string | Mật khẩu (đã được hash bcrypt trước khi lưu) |
| `roles` | string[] | Danh sách role (Admin, Member) |

### Books Collection
| Thuộc tính | Kiểu dữ liệu | Ý nghĩa |
| :--- | :--- | :--- |
| `_id` | ObjectId (string) | Định danh sách |
| `title` | string | Tên sách |
| `author` | string | Tác giả |
| `category` | string | Thể loại |
| `available` | boolean | Tình trạng khả dụng (true = có thể mượn) |

## 2. API Endpoints & Quyền Truy Cập

| STT | Method | Endpoint | Quyền truy cập | Mô tả |
| :---: | :--- | :--- | :--- | :--- |
| **Auth/Users** |
| 1 | POST | `/users/register` | Public | Đăng ký tài khoản (tự động hash mật khẩu) |
| 2 | POST | `/auth/login` | Public | Đăng nhập trả về JWT Token |
| 3 | GET | `/auth/profile` | Logged In | Lấy thông tin tài khoản từ payload |
| 4 | GET | `/users` | Admin | Xem toàn bộ users hệ thống |
| 5 | GET | `/users/:id` | Admin | Lấy thông tin user theo id |
| **Books** |
| 6 | GET | `/books` | Public | Lấy tất cả sách |
| 7 | GET | `/books/:id` | Public | Lấy chi tiết sách theo id |
| 8 | GET | `/books/search?category=abc` | Public | Tìm sách theo thể loại |
| 9 | POST | `/books` | Admin | Thêm mới 1 cuốn sách |
| 10| PATCH | `/books/:id` | Admin | Cập nhật sách |
| 11| DELETE| `/books/:id` | Admin | Xóa vĩnh viễn sách |
| 12| POST | `/books/:id/borrow` | Logged In | Mượn sách (Member & Admin) |

---

## 3. Luồng Kiểm Thử Hệ Thống (Testing Flows)

### A. User Flow (Khách & Thành Viên)
1. **Đăng ký Member:** Bắn POST tới `/users/register` với `username` và `password`. Hệ thống sẽ băm mật khẩu và gắn Role Member mặc định.
2. **Đăng nhập:** Bắn POST `/auth/login`. Kết quả trả về `access_token`. 
3. **Lấy Payload:** Dùng header `Authorization: Bearer <access_token>` gửi yêu cầu GET `/auth/profile`.
4. **Xem Sách:** Gọi GET `/books` để xem tất cả.
5. **Mượn Sách:** Bắn dòng lệnh POST `/books/:id/borrow` với `id` của MongoDB cùng với Bearer Token. Nếu cuốn nào có `available = true`, hệ thống cho mượn và cập nhật thành `false`.

### B. Admin Flow (Quyền Quản Trị)
*Lưu ý: Mọi dự án mới khi chưa có dữ liệu, **User ĐẦU TIÊN** đăng ký tại API `/users/register` sẽ được hệ thống cấp sẵn tự động đặc quyền `[Role.Admin]`.*

1. **Đăng nhập Admin:** Gọi `POST /auth/login` với tài khoản tạo đầu tiên. Trích xuất lấy token.
2. **Thêm Sách:** Dùng token admin gọi POST `/books` cùng Body data tạo sách.
3. **Sửa Sách:** Gọi `PATCH /books/:id` với token Admin.
4. **Xóa Sách:** Dùng `DELETE /books/:id`.
5. **Gỡ check Người Dùng:** Gọi GET `/users` với token Admin này.

### C. Security Flow (Kiểm Thử Mật Khẩu, JWT & Roles)
1. **Bẻ khóa (Auth):** Gửi Request sai mật khẩu tới `/auth/login` → Server báo **401 Unauthorized**.
2. **Thiếu Token:** Khách vãng lai gọi bảo mật bằng `GET /auth/profile` → Server báo **401 Unauthorized**.
3. **Vượt Quyền (Roles):** Dùng Bearer JWT Token của tài khoản Member gửi yêu cầu xóa `DELETE /books/:id` → Vai trò không hợp lệ, Guard tự báo lỗi **403 Forbidden**.
4. **Trùng Lặp Mượn Sách:** Chôm thêm một cuốn có `available = false` thông qua lệnh borrow → Dính Validate Service, ném **400 Bad Request**.

---

## 4. Giải Đáp Cấu Trúc Khung 

**1. Vì sao UsersService nên nằm trong UsersModule?**
Đảm bảo tính Đóng Gói (Encapsulation). Toàn bộ Logic giao tiếp Model Database `MongooseModule` với bảng Users nên chỉ do UsersService và UsersModule đảm trách để các khu vực khác không được xâm phạm sửa đổi trực tiếp DB.

**2. Vì sao AuthModule cần import UsersModule?**
Để AuthModule lấy được bộ cài cung cấp `UsersService.findByUsername()`. Từ đó thư viện Auth bắt đầu đối chiếu được cơ sở dữ liệu xác minh lúc Login.

**3. Access và Refresh Token khác nhau thế nào?**
Access Token được gắn kèm payload xác minh ở mọi thao tác API nhạy cảm, ngắn hạn. Trái lại Refresh Token gửi hiếm hoi chỉ để cấp lại lúc Access Token đã cũ (hết tuổi thọ) để bảo mật chống trộm.

**4. Authentication và Authorization khác nhau thế nào?**
- Authentication (Xác thực): Ứng dụng công nhận bạn là người dùng hợp pháp (Check khớp Pass/Token).
- Authorization (Cấp quyền): Bạn được phép làm hành động gì tiếp theo bên trong App (Kiểm tra Roles Admin/Member).

**5. Vì sao @Public() cần thiết khi dùng global guard?**
Global Guard được cấu trúc tại `APP_GUARD` bắt buộc tất cả endpoint kiểm duyệt chặt. Những API khai thác tự do (như Đăng nhập, Hiển thị sách Catalog) dùng `@Public()` để Decorator Reflector ra tín hiệu cho Guard bypass (cấp thẻ qua cửa miễn phí), tiết kiệm công gỡ token cục bộ.

**6. Vì sao route public và protected phải được thiết kế rõ ràng?**
Định hướng Public sai lầm trên luồng mật (như Profile, Delete Book) sẽ gây tai họa lộ nguồn Mongoose Data, dẫn đến xóa nhầm, trộm cắp data Member. Nếu định hướng Protected sai lầm trên luồng chung (Register, Xem Sách Catalog) sẽ cản trở hoàn toàn quy trình phát triển Traffic và gây sụp đổ Onboarding đối tượng Khách Vãng Lai.
