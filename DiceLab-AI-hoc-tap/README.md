# DiceLab AI – bản triển khai Netlify

Bản này dành cho mục đích dạy và học xác suất: gia sư giải thích toán học, tạo bài tập, và nhận diện mặt xúc xắc nhìn thấy trong ảnh. Không dự báo kết quả gieo thật tiếp theo và không có chức năng cá cược.

## Triển khai đúng trên Netlify

**Lưu ý:** Không dùng Netlify Drop để chỉ tải riêng `public/index.html`. Bản này cần Netlify Functions nên phải deploy cả thư mục dự án qua Git hoặc Netlify CLI.

### Cách A – Git (khuyến nghị)
1. Giải nén ZIP trên máy tính.
2. Đưa toàn bộ nội dung thư mục `DiceLab-AI-hoc-tap` lên một repository Git riêng tư. Không tải file `.env` hoặc API key lên Git.
3. Trong Netlify, chọn Add new project → Import an existing project và kết nối repository đó.
4. Build command để trống; Publish directory là `public`. File `netlify.toml` đã khai báo Functions directory.
5. Trong Project configuration → Environment variables, tạo `OPENAI_API_KEY` với giá trị API key mới. Có thể tạo thêm `OPENAI_MODEL` nếu tài khoản được cấp model khác. Chỉ người lớn quản lý tài khoản API nên thực hiện bước này.
6. Redeploy site sau khi thêm biến môi trường.

### Cách B – Netlify CLI
1. Cài Node.js LTS và Netlify CLI trên máy tính.
2. Mở Terminal tại thư mục dự án, chạy `npm install`.
3. Chạy `npx netlify login`, sau đó `npx netlify link` để liên kết đúng site.
4. Người lớn cấu hình secret bằng lệnh `npx netlify env:set OPENAI_API_KEY` và nhập key mới khi được yêu cầu; không ghi key vào tệp.
5. Chạy `npx netlify deploy --prod`.

## Kiểm tra sau deploy

Mở `https://TEN-SITE.netlify.app/api/health`. Nếu đúng sẽ nhận JSON có `ok: true`; `keyConfigured` cần là `true`. Sau đó thử gửi câu hỏi trong Gia sư AI.

Nếu `/api/health` vẫn 404, kiểm tra Deploy log có mục Functions và xác nhận Netlify đang build từ đúng thư mục gốc chứa `netlify.toml`.

## Bảo mật

- Không dán API key vào HTML, mã JavaScript phía trình duyệt, chat, hoặc repository công khai.
- Nếu key trước đó đã được chia sẻ công khai, cần thu hồi key đó; chỉ tạo key mới khi có người lớn quản lý tài khoản và chi phí API.
- Không commit `.env`; tệp này đã được thêm vào `.gitignore`.
