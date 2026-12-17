# Hệ thống quản lý nhà trọ sinh viên

Ứng dụng web giúp sinh viên đăng ký thuê phòng, thanh toán hóa đơn và giúp chủ trọ quản lý nhà trọ.

## Chức năng

- **Khách thuê:** đăng ký (OTP qua email), đăng nhập, xem phòng, đăng ký thuê phòng và dịch vụ, xem và thanh toán hóa đơn qua SePay.
- **Chủ trọ, nhân viên:** quản lý nhà trọ, phòng, khách thuê, dịch vụ; duyệt thuê phòng; ghi chỉ số điện nước; lập hóa đơn; xem thống kê.
- **Chủ trọ:** quản lý nhân viên, chức vụ và phân quyền.

## Công nghệ

Node.js, Express, Pug, Tailwind CSS, MySQL, MongoDB, Keycloak, Cloudinary, Nodemailer, SePay.

## Cấu trúc thư mục

| Thư mục                                 | Nội dung                             |
| --------------------------------------- | ------------------------------------ |
| `config/`, `server/`                    | Kết nối dịch vụ, gọi API Keycloak    |
| `router/`, `controller/`, `models/`     | Định tuyến, xử lý nghiệp vụ, dữ liệu |
| `middleware/`, `validation/`, `helper/` | Xác thực, kiểm tra dữ liệu, tiện ích |
| `view/`, `public/`                      | Giao diện và tệp tĩnh                |

## 1. Yêu cầu

Node.js 22 LTS trở lên, MySQL 8, MongoDB, Keycloak 26. Cần tài khoản Cloudinary, Gmail (App Password) và SePay sandbox.

## 2. Tải mã và cài thư viện

```bash
git clone https://github.com/hpuno/Nha-Tro-Sinh-Vien.git
cd Nha-Tro-Sinh-Vien
npm install
```

## 3. Tạo cơ sở dữ liệu

```sql
CREATE DATABASE nha_tro CHARACTER SET utf8mb4;
```

Các bảng được tạo tự động khi chạy ứng dụng.

## 4. Cấu hình Keycloak

1. Tạo realm, ví dụ `nha-tro`.
2. Tạo client `nha-tro-app`: bật Client authentication, Direct access grants, Service accounts roles.
3. Ở Service accounts roles, gán các role của `realm-management`: `manage-users`, `view-users`, `view-realm`.
4. Tạo hai realm role: `ADMIN` và `KHACH_THUE`.
5. Realm settings > User profile: bỏ bắt buộc với `lastName` (ứng dụng chỉ gửi firstName).

## 5. Tạo file .env

```
PORT=3000
KEY=chuoi_bi_mat_bat_ky
HOST=localhost
PORT_MYSQL=3306
USER=root
PASS=
DATABASE=nha_tro
MONGODB=mongodb://127.0.0.1:27017/nha_tro
KEYCLOAK_URL=http://localhost:8080
KEYCLOAK_REALM=nha-tro
KEYCLOAK_CLIENT_ID=nha-tro-app
KEYCLOAK_CLIENT_SECRET=
CLOUD_NAME=
API_KEY=
API_SECRET=
EMAIL=
PASS_NODEMAIL=
SEPAY_ENV=sandbox
SEPAY_MERCHANT_ID=
SEPAY_SECRET_KEY=
```

Lưu ý: nếu hệ điều hành đã có biến `USER` (Linux, macOS), dotenv không ghi đè. Hãy chạy `unset USER` trước khi khởi động.

## 6. Chạy

```bash
npm run build
npm start
```

Khách thuê: http://localhost:3000 . Quản trị: http://localhost:3000/admin/auth/signin

## 7. Tạo chủ trọ đầu tiên (sau khi chạy lần đầu)

Trong Keycloak, tạo user (username = email), đặt mật khẩu (tắt Temporary), bật Email verified, gán role `ADMIN`, rồi sao chép ID của user. Chạy trên MySQL:

```sql
INSERT INTO CHUC_VU(CV_TEN,CV_LEVEL,CV_NGAYTAO) VALUES ('Chủ trọ',1,CURDATE());
SET @cv = LAST_INSERT_ID();
INSERT INTO NHA_TRO(NT_TEN,NT_DIACHI,NT_NGAYTAO) VALUES ('Nhà trọ 1','Cần Thơ',CURDATE());
SET @nt = LAST_INSERT_ID();
INSERT INTO NHAN_VIEN(NV_TEN,NV_keycloak,NV_EMAIL,NV_NGAYTAO) VALUES ('Chủ trọ','ID_KEYCLOAK','admin@example.com',CURDATE());
INSERT INTO PHAN_CONG(NV_ID,NT_ID,CV_ID) VALUES (LAST_INSERT_ID(),@nt,@cv);
INSERT INTO DICH_VU(DV_TEN,DV_GIA,DV_DVT,DV_NGAYTAO) VALUES
('Điện',3500,'kWh',CURDATE()),('Nước',10000,'m3',CURDATE()),('Lấy rác',20000,'tháng',CURDATE());
```

Tên ba dịch vụ phải đúng như trên. Đơn giá chỉ là ví dụ.

## 8. Thanh toán SePay

Webhook: `https://<tên-miền-công-khai>/sepay/webhook` (dùng ngrok khi chạy máy cá nhân). Sửa `success_url`, `error_url`, `cancel_url` trong `controller/client/bill.controller.js` thành tên miền của bạn.
