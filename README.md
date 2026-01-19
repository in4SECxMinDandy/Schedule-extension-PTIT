# QLDT Supporter - Extension Hỗ Trợ Đăng Ký Môn Học

## 📋 Giới Thiệu

**QLDT Supporter** là một extension trình duyệt được phát triển để hỗ trợ sinh viên PTIT trong việc đăng ký môn học trên hệ thống QLDT (Quản Lý Đào Tạo). Extension cung cấp giao diện trực quan để xem trước thời khóa biểu dự kiến, giúp sinh viên dễ dàng phát hiện các môn học bị trùng lịch trước khi đăng ký chính thức.

### Tác giả
**Hà Quang Minh** - B23DCAT190

---

## ✨ Tính Năng Chính

### 1. Xem Thời Khóa Biểu Dự Kiến
- Hiển thị bảng thời khóa biểu 20 tuần học kỳ
- Chia thành 2 giai đoạn: Tuần 1-10 và Tuần 11-20
- Hiển thị theo tiết học (tiết 7 đến tiết 21)
- Phân biệt rõ các ca học: Sáng, Chiều, Tối

### 2. Chọn Môn Học Trực Quan
- Nút "Chọn" được thêm vào mỗi dòng môn học
- Click để thêm/xóa môn học khỏi lịch dự kiến
- Môn học đã chọn được highlight màu xanh lá
- Tag hiển thị các môn đã chọn ở header

### 3. Phát Hiện Trùng Lịch
- Tự động phát hiện các tiết học bị trùng
- Ô bị trùng được đánh dấu màu đỏ
- Thông báo alert khi có môn bị trùng lịch

### 4. Giao Diện Thân Thiện
- Panel có thể kéo thả (drag & drop) tùy ý
- Nút thu gọn/mở rộng để tiết kiệm không gian
- Tự động tránh các nút nổi của website
- Lưu vị trí và trạng thái vào localStorage

### 5. Hỗ Trợ Đa Định Dạng Lịch
- Định dạng mới: `Thứ 3,tiết 10->11,...,13/01/26 đến 03/02/26`
- Định dạng cũ: `Thứ 3,từ 07:00 đến 08:50,...,13/01/2026 đến 03/02/2026`
- Tự động nhận diện và xử lý cả hai định dạng

---

## 🛠️ Cài Đặt

### Yêu Cầu
- Trình duyệt: Chrome, Edge, hoặc các trình duyệt Chromium-based
- Hệ thống QLDT của PTIT

### Các Bước Cài Đặt

1. **Tải Extension**
   - Clone hoặc tải về thư mục extension

2. **Mở Trang Quản Lý Extension**
   - Chrome: Truy cập `chrome://extensions/`
   - Edge: Truy cập `edge://extensions/`

3. **Bật Chế Độ Developer**
   - Bật toggle "Developer mode" (Chế độ nhà phát triển) ở góc trên bên phải

4. **Tải Extension**
   - Click "Load unpacked" (Tải tiện ích đã giải nén)
   - Chọn thư mục chứa extension (thư mục có file `manifest.json`)

5. **Hoàn Tất**
   - Extension sẽ xuất hiện trong danh sách
   - Truy cập trang đăng ký môn học QLDT để sử dụng

---

## 📖 Hướng Dẫn Sử Dụng

### Bước 1: Truy Cập Trang Đăng Ký
Đăng nhập vào QLDT và truy cập trang **Đăng ký môn học**:
```
https://qldt.ptit.edu.vn/public/#/dangkymonhoc
```

### Bước 2: Panel TKB Dự Kiến
Sau khi trang tải xong, panel "Thời Khóa Biểu Dự Kiến" sẽ xuất hiện ở đầu trang với:
- **Header tím**: Hiển thị tên và các môn đã chọn
- **Nút −/+**: Thu gọn hoặc mở rộng panel
- **Bảng TKB**: 2 bảng cho 20 tuần học kỳ

### Bước 3: Chọn Môn Học
1. Tìm môn học muốn đăng ký trong bảng danh sách
2. Click nút **"Chọn"** ở cột cuối cùng
3. Các ô tương ứng trong bảng TKB sẽ được tô màu:
   - 🟢 **Xanh lá**: Môn học đã chọn (không trùng)
   - 🔴 **Đỏ**: Có trùng lịch với môn khác

### Bước 4: Xóa Môn Học
- Click nút **"Xóa"** trên dòng môn học
- Hoặc click nút **×** trên tag môn học ở header

### Bước 5: Di Chuyển Panel
- Giữ chuột vào **header tím** và kéo để di chuyển panel
- Vị trí được lưu tự động, lần sau sẽ hiển thị ở vị trí đã lưu

### Bước 6: Thu Gọn Panel
- Click nút **−** để thu gọn panel (chỉ còn header)
- Click nút **+** để mở rộng lại
- Trạng thái được lưu tự động

---

## 📁 Cấu Trúc Thư Mục

```
Extension QLDT đk Lịch/
├── manifest.json          # File cấu hình extension
├── content.js             # Script chính của extension
├── README.md              # File hướng dẫn này
└── lib/                   # Thư viện bên thứ 3
    ├── jquery.min.js      # jQuery v3.x
    ├── moment.min.js      # Moment.js (xử lý ngày tháng)
    └── axios.min.js       # Axios (HTTP client)
```

---

## ⚙️ Cấu Hình

### Các Thông Số Có Thể Điều Chỉnh (trong content.js)

```javascript
const CONFIG = {
    semester_start_date: '01/01/2026',  // Ngày bắt đầu học kỳ (fallback)
    rows: 15,                            // Số tiết hiển thị (7 -> 21)
    weeks_per_table: 10,                 // Số tuần mỗi bảng
    days_per_week: 7,                    // Số ngày mỗi tuần
    total_weeks: 20                      // Tổng số tuần học kỳ
};
```

---

## 🔧 Xử Lý Sự Cố

### Panel Không Xuất Hiện
1. Kiểm tra bạn đang ở trang **đăng ký môn học** (`/dangkymonhoc`)
2. Mở Console (F12) và kiểm tra log:
   - `"QLDT Extension: Script đã được khởi chạy"` - Extension đã load
   - `"QLDT Extension: On course registration page"` - Đang ở đúng trang
   - `"QLDT Extension: Ready"` - Panel đã được tạo

### Không Thêm Được Môn Học
1. Kiểm tra Console có thông báo lỗi regex không
2. Đảm bảo ô lịch học có định dạng đúng:
   - `Thứ X,tiết A->B,...,DD/MM/YY đến DD/MM/YY`
   - Hoặc `Thứ X,từ HH:MM đến HH:MM,...,DD/MM/YYYY đến DD/MM/YYYY`

### Lịch Hiển Thị Sai Tuần
- Extension tự động điều chỉnh nếu ngày bắt đầu học kỳ không khớp
- Kiểm tra log `"QLDT Extension: Adjusted Weeks"` để xem có điều chỉnh không

### Reset Vị Trí Panel
Mở Console (F12) và chạy:
```javascript
localStorage.removeItem('qldt-ext-pos');
localStorage.removeItem('qldt-ext-collapsed');
```
Sau đó refresh trang.

---

## 🎨 Màu Sắc Quy Ước

| Màu | Ý Nghĩa |
|-----|---------|
| ⬜ Trắng | Ô trống, chưa có lịch |
| 🟩 Xanh lá (#4CAF50) | Đã chọn môn học, không trùng |
| 🟥 Đỏ (#F44336) | Có trùng lịch (2+ môn cùng tiết) |
| 🟪 Tím gradient | Header panel (có thể kéo) |

---

## 📝 Ghi Chú Kỹ Thuật

### API Được Sử Dụng
- `POST /api/sch/w-locdshockytkbuser`: Lấy danh sách học kỳ và ngày bắt đầu

### Thư Viện Sử Dụng
- **jQuery 3.x**: DOM manipulation
- **Moment.js**: Xử lý và tính toán ngày tháng
- **Axios**: Gọi API

### Tương Thích
- Manifest Version: 3
- Chạy trên: Tất cả URL (content script)
- Thời điểm chạy: `document_start`

---

## 📌 Lưu Ý Quan Trọng

1. **Extension chỉ hỗ trợ xem trước** - Không tự động đăng ký môn học
2. **Dữ liệu không được lưu** - Refresh trang sẽ mất các môn đã chọn
3. **Chỉ hoạt động trên QLDT PTIT** - Không hoạt động trên các hệ thống khác
4. **Cần đăng nhập** - Extension sử dụng token từ session để gọi API

---

## 🔄 Lịch Sử Phiên Bản

### v2.0.1 (Hiện tại)
- Thêm tính năng kéo thả panel
- Thêm nút thu gọn/mở rộng
- Tự động tránh nút nổi của website
- Lưu vị trí và trạng thái panel
- Hỗ trợ định dạng lịch mới (tiết X->Y)
- Sửa lỗi regex không match định dạng mới
- Chỉ chạy trên trang đăng ký môn học

### v1.0.0
- Phiên bản đầu tiên
- Hiển thị TKB dự kiến
- Chọn/xóa môn học
- Phát hiện trùng lịch

---

## 📧 Liên Hệ & Đóng Góp

Nếu bạn gặp vấn đề hoặc có ý tưởng cải tiến, vui lòng:
- Tạo Issue trên GitHub
- Liên hệ qua email: MinhHQ.B23AT190@stu.ptit.edu.vn

---

## ⚖️ License

Dự án này được phát triển cho mục đích học tập và hỗ trợ sinh viên PTIT.
Mọi quyền thuộc về tác giả.

---

**Made with ❤️ by Hà Quang Minh - PTIT**
