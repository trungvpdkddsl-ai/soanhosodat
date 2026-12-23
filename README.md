# Soạn hồ sơ chuyển nhượng quyền sử dụng đất (Gemini + Vercel)

## 1. Lấy Gemini API key
1. Vào https://aistudio.google.com/ Tạo API key (`GEMINI_API_KEY`).

## 2. Đưa mã lên GitHub (`trungvpdkddsl-ai/soanhosodat`)
- Giải nén file zip sửa lại, giữ nguyên cấu trúc thư mục gốc:
  - `api/read.js`
  - `public/index.html`
  - `vercel.json`
  - `.gitignore`
  - `README.md`

## 3. Cấu hình trên Vercel
1. Vào Project Settings > Environment Variables, thêm:
   - `GEMINI_API_KEY`: API key Gemini
   - `APP_PASSWORD`: mật khẩu truy cập ứng dụng
   - `GEMINI_MODEL` (tùy chọn): mặc định `gemini-2.5-flash`
2. Bấm **Redeploy**.

## Điểm đã sửa
- Chuyển `api/read.js` từ Anthropic Messages API sang Google Gemini API (`generateContent`, ép JSON output, hỗ trợ mime_type ảnh linh hoạt, kiểm tra mật khẩu an toàn).
- Cập nhật thông báo lỗi ở `public/index.html` để không còn nhắc `claude.ai`.
