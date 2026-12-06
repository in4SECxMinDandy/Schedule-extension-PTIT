# QLDT by Minh

Tiện ích Chromium hỗ trợ xem trước thời khóa biểu khi chọn lớp học phần trên cổng đăng ký PTIT. Tiện ích tô màu các tiết đã chọn, cảnh báo trùng lịch và hỗ trợ lưu lịch dự kiến thành PDF qua hộp thoại in của trình duyệt.

**Lịch dự kiến không phải đăng ký chính thức.** Bạn vẫn phải đăng ký và kiểm tra trạng thái trên cổng của trường.

## Cài đặt

1. Tải hoặc clone repository về máy và giữ nguyên cấu trúc thư mục.
2. Mở `edge://extensions/` trên Microsoft Edge hoặc `chrome://extensions/` trên Google Chrome.
3. Bật **Developer mode** (Chế độ nhà phát triển).
4. Chọn **Load unpacked** (Tải tiện ích đã giải nén), sau đó chọn thư mục chứa `manifest.json`.
5. Đăng nhập và mở [cổng đăng ký học phần](https://dkmh.ptit.edu.vn/course-registration/). Nếu trang đã mở, tải lại trang.

Sau khi cập nhật mã nguồn, bấm **Reload** trên thẻ `QLDT by Minh` trong trang quản lý tiện ích rồi tải lại trang đăng ký.

## Xem và chọn lịch dự kiến

1. Trên trang đăng ký, tìm lớp trong **Danh sách môn học mở đăng ký**. Kéo ngang bảng nếu cần để thấy cột **Chọn** do tiện ích thêm vào.
2. Bấm **Chọn** ở dòng nhóm/tổ muốn xem. Nút chuyển thành **Xóa**; nhãn trên khung lịch hiển thị tên môn, nhóm, tổ và mã lớp khi có dữ liệu.
3. Mở hoặc thu gọn khung bằng nút **+ / −**. Kéo thanh tiêu đề để di chuyển khung. Dùng nút **− / +** cạnh “Thu phóng lịch” để chỉnh kích thước bảng từ 50% đến 150%.
4. Bấm **Xóa** ở dòng đã chọn để bỏ khỏi lịch dự kiến. Chọn nhóm khác của cùng mã môn sẽ thay thế lựa chọn trước.

Các ô xanh thể hiện lịch đã chọn; ô đỏ cho biết có từ hai môn trùng cùng tuần, thứ và tiết. Ô trắng là ô trống. Có thể chọn tối đa 8 môn. Tiện ích hiển thị hai bảng tuần 1–10 và 11–20, với tối đa 20 tiết mỗi ngày. Lịch thực hành và buổi học đơn lẻ được đưa vào khi cổng cung cấp thông tin tương ứng.

## Xuất PDF

1. Chọn các lớp cần xem, rồi bấm **Xuất PDF** trên thanh tiêu đề của khung lịch.
2. Trong hộp thoại in, chọn **Save as PDF / Lưu dưới dạng PDF** làm máy in và lưu tệp.
3. Nếu màu không xuất hiện trong bản xem trước, bật **Background graphics / Đồ họa nền**. Bố cục được thiết kế cho giấy A3 ngang; có thể đổi khổ giấy hoặc tỷ lệ trong hộp thoại in.

PDF bố trí danh sách lớp đã chọn theo bốn cột đều nhau và hai bảng lịch trên cùng một trang A3 ngang. Kiểm tra bản xem trước và giảm tỷ lệ in nếu thay đổi khổ giấy làm nội dung tràn trang. Nếu trình duyệt chặn cửa sổ in, hãy cho phép cửa sổ bật lên cho trang đăng ký rồi thử lại. Có thể xuất bảng trống khi chưa chọn môn.

## Lưu ý về dữ liệu

- Môn đã chọn chỉ nằm trong phiên trang hiện tại; tải lại trang sẽ xóa danh sách lựa chọn. Vị trí và trạng thái thu gọn của khung được lưu trong `localStorage` của trang.
- Trên trang mới, tuần đầu được tính từ thứ Hai của ngày học sớm nhất trong các dòng đang hiển thị **khi chọn môn đầu tiên**. Hãy bỏ bộ lọc trước khi chọn để tránh lệch mốc tuần. Chỉ 20 tuần từ mốc đó được vẽ; lịch ngoài phạm vi không xuất hiện.
- Giờ bắt đầu hiển thị theo bảng thời gian được cung cấp: tiết 1–16 từ 07:00 đến 22:00 cách nhau một giờ; tiết 17–20 lần lượt là 22:06, 22:12, 22:18 và 22:24. Kiểm tra lại thông báo của trường nếu có thay đổi.
- Tiện ích dựa vào cấu trúc bảng và chuỗi thời khóa biểu trên trang. Nếu trường thay đổi giao diện hoặc lịch, kết quả có thể thiếu hoặc sai; luôn đối chiếu lịch và phòng trên cổng trước khi đăng ký.
- Khi cổng báo ngoài thời gian đăng ký, bạn vẫn có thể xem lịch dự kiến từ dữ liệu hiển thị, nhưng điều đó không mở quyền đăng ký.

## Xử lý sự cố

- **Không thấy khung hoặc nút Chọn:** kiểm tra tiện ích đang bật, tải lại tiện ích và trang, rồi chờ danh sách môn tải xong. Đảm bảo đang mở trang đăng ký.
- **Không thấy lịch sau khi chọn:** kiểm tra lớp có thông tin thứ, tiết và ngày trên cổng; bỏ lọc trước khi tải lại và chọn lại. Đối chiếu mốc 20 tuần ở trên.
- **Khung che nội dung:** nhấn **−** để thu gọn hoặc kéo tiêu đề đến vị trí khác.
- **Không mở được hộp thoại xuất PDF:** cho phép popup và thử lại; trong hộp thoại in, chọn máy in PDF thay vì máy in giấy.

## Cấu trúc dự án

```text
manifest.json          Khai báo tiện ích Manifest V3
content.js             Giao diện, xử lý lịch và xuất qua hộp thoại in
lib/jquery.min.js      jQuery
lib/moment.min.js      Xử lý ngày
lib/axios.min.js       HTTP client cho API học kỳ của trang cũ
```

Content script hiện được khai báo trên tất cả URL và chỉ khởi tạo giao diện ở đường dẫn đăng ký đã nhận diện. Trên trang cũ, nếu có `CURRENT_USER` trong session, tiện ích dùng token phiên để gọi API cùng nguồn lấy ngày bắt đầu học kỳ. Tiện ích không tự gửi yêu cầu đăng ký môn.

Tác giả: Hà Quang Minh — B23DCAT190.
