# AEROSPORT demo theo 19 UC

Website: https://aerosport-19uc-demo.vercel.app/

Đây là nguyên mẫu tương tác cho báo cáo môn Phát triển TMĐT. Máy chủ demo chia sẻ bộ dữ liệu mẫu giữa các tab, với phiên đăng nhập riêng cho từng tab. Máy chủ giữ dữ liệu trong bộ nhớ và phục hồi dữ liệu gốc khi khởi động lại. Cổng thanh toán, thiết bị POS, email và đối tác vận chuyển là mô phỏng.

Chạy `node server.mjs` và mở [localhost cổng 4180](http://127.0.0.1:4180/). Truyền số cổng làm đối số nếu cần dùng cổng khác. Không cần cài package hoặc build. Khi dùng máy chủ tĩnh, demo tiếp tục lưu dữ liệu trong localStorage với khóa `aerosport-19uc-v2`.

Danh mục gốc có 100 sản phẩm và 94 ảnh lưu cục bộ từ [danh mục FBshop](https://fbshop.vn/danh-muc/). Sáu sản phẩm gốc sử dụng ảnh minh họa và vẫn liên kết với các đơn mẫu. Link nguồn ảnh nằm dưới ảnh ở trang chi tiết. Giá, SKU và lượng tồn là dữ liệu dùng thử. Giao diện dùng font Inter có bộ ký tự tiếng Việt, lưu cục bộ trong `assets/fonts`.

Chạy kiểm tra nghiệp vụ bằng `node verify.mjs`. Bộ kiểm tra bao gồm quy tắc nghiệp vụ, phân quyền, giao dịch lặp, giữ/xuất/hoàn tồn và biểu mẫu.

Mở **Hướng dẫn dùng thử** để xem các tài khoản và mật khẩu được sinh cho bộ dữ liệu đang chạy.

| Vai trò | Phạm vi |
| --- | --- |
| Khách hàng | Đơn và hồ sơ của mình |
| Nhân viên Hà Đông | Đủ quyền vận hành tại Hà Đông |
| Thu ngân Hà Đông | Đơn, nhận hàng, POS tại Hà Đông |
| Nhân viên Cầu Giấy | Cửa hàng Cầu Giấy |
| Quản trị viên | Toàn hệ thống |

Vai trò lấy từ tài khoản. Dùng liên kết **Kích hoạt nhân viên được mời** trong **Hướng dẫn dùng thử** để mở lời mời còn hiệu lực.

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
| UC14 | Đánh giá sản phẩm đã mua và phản hồi quản trị | #reviews, #work?view=reviews |
| UC15 | Sản phẩm/SKU/tồn | #work?view=products, #work?view=stock |
| UC16 | Danh mục | #work?view=categories |
| UC17 | Khuyến mãi | #work?view=promos |
| UC18 | Người dùng/kích hoạt/quyền | #work?view=users, #activate |
| UC19 | Thống kê và thành phần | #work?view=dashboard |

Nhân viên chỉ thấy chức năng trong quyền và dữ liệu cửa hàng được phân công. Quản trị viên có thể xem toàn hệ thống. Việc ẩn nút cũng đi kèm kiểm tra trong bộ xử lý nghiệp vụ của nguyên mẫu; đây không thay thế kiểm tra trên server khi xây dựng hệ thống thật.

Không tự biến mọi trạng thái mẫu thành thao tác thu hoặc giao hàng. Các nút chỉ hiện khi đúng điều kiện: đơn chưa rõ thanh toán chỉ được đối soát; tạo vận đơn chưa xuất kho; xác nhận bàn giao mới xuất; đã thu tại POS vẫn phải trở lại kiểm tra nhận hàng. Các đơn cuối cùng giữ kết quả cũ khi yêu cầu được gửi lặp.

### Dùng thử giao tận nơi và duyệt thanh toán

1. Đăng nhập tài khoản khách hàng. Từ giỏ mẫu, chọn **Giao tận nơi**, kiểm tra địa chỉ và số điện thoại nhận hàng, rồi chọn COD hoặc **Thanh toán trực tuyến**. Có thể dùng mã `CHAMSAN10` để kiểm tra tiền giảm và phí giao.
2. Kiểm tra thông tin ở phần đơn hàng, xác nhận và bấm **Đặt hàng**. Với đơn trực tuyến, ứng dụng mở ngay trang QR. Khách bấm **Tôi đã thanh toán** một lần để gửi yêu cầu.
3. Mở tab mới, đăng nhập quản trị viên rồi vào **Duyệt thanh toán**. Kiểm tra mã đơn và số tiền, bấm **Xác nhận đã nhận tiền**. Tab khách tự cập nhật **Thanh toán thành công**.
4. Nhân viên nhận đơn sau khi đơn đã thanh toán, sau đó chuẩn bị, tạo vận đơn, bàn giao và ghi giao thành công như luồng UC10–UC11.

Quan sát sự kiện qua `POST /api/payments/:id/report` của khách, `POST /api/payments/:id/confirm` của admin và `GET /api/payments/:id` để tải trạng thái ở tab khách. Mục **Mô phỏng đối tác và timeout** trong Hướng dẫn chạy luồng đối soát UC8 gốc.

Trang đặt hàng tự cập nhật tóm tắt khi đổi thông tin nhận hàng, cách thanh toán hoặc mã ưu đãi. Tích **Tôi đã kiểm tra thông tin đơn hàng** rồi bấm **Đặt hàng**. Ở mục **Vận chuyển**, nhân viên đối chiếu kết quả của đối tác rồi bấm **Xác nhận giao hàng**. Với đơn COD, nhập số tiền đã thu trước khi xác nhận.

Từ **Đánh giá**, khách xem hai danh sách **Chờ đánh giá** và **Đã đánh giá**. Danh sách lấy sản phẩm từ đơn đã hoàn thành của tài khoản. Chọn **Viết đánh giá**, số sao và nhập nhận xét. Khi chạy máy chủ localhost, tab **Đã đánh giá** tự cập nhật phản hồi của quản trị viên.
