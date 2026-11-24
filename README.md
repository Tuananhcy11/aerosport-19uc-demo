# AEROSPORT demo theo 19 UC

Website: https://aerosport-19uc-demo.vercel.app/

Đây là nguyên mẫu tương tác cho báo cáo môn Phát triển TMĐT. Dữ liệu dùng chung giữa các vai trò trong cùng trình duyệt, lưu ở localStorage với khóa `aerosport-19uc-v2`. Chưa kết nối PostgreSQL hoặc xác thực server. Cổng thanh toán, thiết bị POS, email và đối tác vận chuyển là mô phỏng, không tạo giao dịch thật.

Các tệp chạy website: `index.html`, `style.css`, `app.mjs`, `views.mjs`, `domain.mjs`, `seed.mjs`, `art.mjs`. Không cần bước build. Khi chạy tại máy cá nhân, phục vụ thư mục bằng một HTTP server, ví dụ `python -m http.server 8080`, rồi mở `http://localhost:8080/`.

Chạy kiểm tra nghiệp vụ bằng `node verify.mjs`. Bộ kiểm tra có 34 nhóm về các quy tắc nghiệp vụ, phân quyền, giao dịch lặp, giữ/xuất/hoàn tồn và biểu mẫu.

Tài khoản demo có mật khẩu chung `Demo12345`:

| Vai trò | Tài khoản | Phạm vi |
| --- | --- | --- |
| Khách hàng | khach@aerosport.test | Đơn và hồ sơ của mình |
| Nhân viên | hadong@aerosport.test | Hà Đông, đủ quyền vận hành |
| Thu ngân | thungan@aerosport.test | Hà Đông, đơn/nhận hàng/POS |
| Nhân viên | caugiay@aerosport.test | Cầu Giấy |
| Quản trị viên | admin@aerosport.test | Toàn hệ thống |

Vai trò lấy từ tài khoản. Đăng nhập không có danh sách cho người dùng tự chọn vai trò. Tài khoản `moitao@aerosport.test` đang Chờ kích hoạt; mã mời `KICHHOAT-DEMO` có hạn đến 16/11/2026 lúc 10:00 theo đồng hồ dữ liệu demo.

Mở **Hướng dẫn dùng thử** để xem ý nghĩa các đơn mẫu, khôi phục dữ liệu hoặc bật kịch bản lỗi. Bộ dữ liệu có đồng hồ cố định 15/11/2026 lúc 10:00 và 23 đơn ở các trạng thái khác nhau. Cùng mã đơn luôn dùng cùng biến thể, giá chốt và cửa hàng. Khả dụng = thực tế − lượng giữ, có thể âm sau khi kiểm kê thiếu; khi đó khóa bán thay vì xóa lượng giữ.

Đối chiếu màn hình:

| UC | Chức năng | Route chính |
| --- | --- | --- |
| UC1 | Tìm kiếm và xem sản phẩm | #catalog, #product?id=p1 |
| UC2 | Giỏ hàng | #cart |
| UC3 | Đăng ký | #register |
| UC4 | Đăng nhập/khôi phục | #login, #reset |
| UC5 | Hồ sơ/địa chỉ/mật khẩu | #profile |
| UC6 | Giao tận nơi | #checkout?mode=delivery |
| UC7 | Nhận tại cửa hàng | #checkout?mode=pickup |
| UC8 | Trực tuyến và đối soát | #payment?id=AS26014 |
| UC9 | Theo dõi và hủy | #orders, #order?id=AS26010 |
| UC10 | Chuẩn bị đơn | #work?view=orders |
| UC11 | Vận chuyển/COD/hàng hoàn | #work?view=shipping |
| UC12 | Quét nhận và biên nhận | #work?view=pickup |
| UC13 | Phiên thu tiền POS | #work?view=pos |
| UC14 | Đánh giá và phản hồi | #work?view=reviews |
| UC15 | Sản phẩm/SKU/tồn | #work?view=products, #work?view=stock |
| UC16 | Danh mục | #work?view=categories |
| UC17 | Khuyến mãi | #work?view=promos |
| UC18 | Người dùng/kích hoạt/quyền | #work?view=users, #activate |
| UC19 | Thống kê và thành phần | #work?view=dashboard |

Nhân viên chỉ thấy chức năng trong quyền và dữ liệu cửa hàng được phân công. Quản trị viên có thể xem toàn hệ thống. Việc ẩn nút cũng đi kèm kiểm tra trong bộ xử lý nghiệp vụ của nguyên mẫu; đây không thay thế kiểm tra trên server khi xây dựng hệ thống thật.

Không tự biến mọi trạng thái mẫu thành thao tác thu hoặc giao hàng. Các nút chỉ hiện khi đúng điều kiện: đơn chưa rõ thanh toán chỉ được đối soát; tạo vận đơn chưa xuất kho; xác nhận bàn giao mới xuất; đã thu tại POS vẫn phải trở lại kiểm tra nhận hàng. Các đơn cuối cùng giữ kết quả cũ khi yêu cầu được gửi lặp.
