# Rikkei LMS Video Monitor 1.0.2

Bản độc lập từ LMS Auto Study 2.2.0. Giữ giao diện tối, icon, khóa cố định AI Driven Software Development, phạm vi bài/session/khóa, nút dừng và log. Phát video HTML5 khả dụng theo thao tác người dùng và kiểm tra tiến độ video chính thức bằng GET trên LMS; không tự gửi tiến độ, không tự trả lời câu hỏi, không gọi AI, không thay đổi phiên đăng nhập. Không cần API key. Bài hoặc session bị khóa được bỏ qua, trạng thái thiếu dữ liệu hiển thị chưa rõ.

## Cài đặt
1. Giải nén ZIP vào thư mục riêng.
2. Mở chrome://extensions, bật Developer mode, chọn Load unpacked và thư mục chứa manifest.json.
3. Tắt bản cũ khi thử nghiệm để tránh hai bảng nổi chồng nhau. Tải lại trang LMS.
4. Mở bảng ▶, bấm Xem để hoàn thành video cho bài đang mở, hoặc chọn phạm vi và bấm Kiểm tra tiến độ theo phạm vi. Nếu video nhúng hoặc không tự phát, bấm Play trên trình phát chính thức. Tự trả lời câu hỏi trong video. Nút Dừng dừng theo dõi, không dừng trình phát. Theo dõi mỗi 15 giây và kết thúc khi LMS xác nhận hoàn thành, chuyển bài, dừng thủ công, hết 2 giờ hoặc lỗi liên tiếp.

Kiểm tra cú pháp và unit test mô phỏng; chưa chạy trên Chrome hoặc LMS thực tế. API có thể thay đổi hoặc từ chối truy cập; khi đó đăng nhập lại hoặc dùng giao diện LMS chính thức.

## Phạm vi khóa học
Chỉ hỗ trợ [ADV-k24] AI Driven Software Development (ID 6b10c325c2d761576a08b298). Không tải danh sách các khóa khác. Bài/session phải thuộc khóa này; phạm vi khóa dùng ID cố định.
