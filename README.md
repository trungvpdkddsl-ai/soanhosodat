# VPLS MINH HÒA - Hồ Sơ Đất Đai

Giao diện soạn thảo 2 cột, kho mẫu 5 biểu mẫu, hỗ trợ tải mẫu lên (.html/.txt), sửa trực tiếp trên trang (contenteditable), xuất Word từng mẫu/trọn bộ, chạy offline 0 token API.


## Khôi phục v30
- Giữ nguyên giao diện VPLS MINH HÒA (v27).
- Nhúng lại TPL gốc từ v26, hàm splitAddressVN, và endpoint OCR /api/read.
- Kèm thư mục docs_reference/ chứa 3 tài liệu hồ sơ đính kèm.

- v31: Sửa lỗi SyntaxError do hàm splitAddressVN gọi toTitlePlaceVN chưa định nghĩa và chuẩn hóa khối OCR/TPL.
