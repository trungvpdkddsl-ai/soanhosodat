# Soạn hồ sơ chuyển nhượng quyền sử dụng đất (Bản Gemini API)

## 1. Lấy Gemini API key
1. Vào https://aistudio.google.com/apikey và tạo API key mới.
2. Gắn billing / kiểm tra hạn mức trên Google AI Studio hoặc Google Cloud nếu xử lý nhiều hồ sơ.

## 2. Đưa mã lên GitHub
1. Giải nén file zip.
2. Vào https://github.com/new, đặt tên repo (ví dụ `ho-so-chuyen-nhuong-gemini`), chọn **Private**, bấm Create.
3. Upload toàn bộ nội dung trong thư mục (`api/`, `public/`, `vercel.json`, `.gitignore`, `README.md`).

## 3. Đưa lên Vercel
1. Vào https://vercel.com, đăng nhập bằng GitHub.
2. Add New > Project > chọn repo > Framework Preset: **Other**.
3. Mở **Environment Variables**, thêm:
   - `GEMINI_API_KEY`: API key từ Google AI Studio
   - `APP_PASSWORD`: mật khẩu dài, khó đoán do bạn tự đặt
   - `GEMINI_MODEL` (tùy chọn): mặc định `gemini-3.5-flash-lite`
4. Bấm **Deploy**. Bạn nhận được địa chỉ dạng `https://ten-du-an.vercel.app`.

## Lưu ý
- Ảnh CCCD và sổ đỏ được gửi qua serverless function của Vercel tới Gemini API; ứng dụng không lưu ảnh.
- Đảm bảo có sự đồng ý của chủ thể dữ liệu theo quy định bảo vệ dữ liệu cá nhân.
- Không ghi API key vào mã nguồn.
