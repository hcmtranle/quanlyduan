# File bàn giao — Dashboard Quản Lý Dự Án (quanlyduan)

Ghi lại cho các phiên làm việc Claude Code sau này (hoặc cho Thầy Tạo / Cô Hương tra cứu lại), để không phải dò lại từ đầu.

## Trạng thái hiện tại (cập nhật 2026-12-07)

- **Đã triển khai thật, đang chạy, hoạt động đầy đủ qua domain chính thức.** Không còn là bản nháp.
- Repo GitHub: `hcmtranle/quanlyduan` (nhánh `main`).
- Vercel: project `quanlyduan` dưới tài khoản Vercel `hcmtranle` (scope `hcmtranle1`), kết nối trực tiếp với repo GitHub — push lên `main` là tự động deploy lại, không cần làm gì thêm.
- Link tạm (luôn hoạt động): https://quanlyduan-ashen.vercel.app
- **Domain chính thức: https://quanly.trithuclab.net — ĐÃ HOẠT ĐỘNG (HTTPS, SSL đã cấp, hết hạn 07/03/2027).** Thầy đã thêm bản ghi CNAME trên Mắt Bão (`quanly` → `843816ff46b2de11.vercel-dns-017.com.`), Vercel đã xác minh `configured_correctly` và đã kiểm tra thực tế trả về HTTP 200.
- Backend: Firebase (Authentication Email/Password + Firestore), dùng **chung** project Firebase `tri-thuc-lab-de-kiem-tra` với app "Đề kiểm tra" đã có từ trước — KHÔNG phải project riêng (vì tài khoản Google của Thầy đã hết quota tạo project Firebase mới).
- Để tách dữ liệu an toàn với app Đề kiểm tra: dashboard này dùng collection Firestore riêng tên `quanly_users` (app kia dùng `/users/{uid}`). Hai collection độc lập, không đụng nhau.
- `firestore.rules` trong repo là **bản đã ghép**: giữ nguyên rules của app Đề kiểm tra + thêm rules riêng cho `quanly_users`. Đã deploy thật lên Firebase bằng `firebase deploy --only firestore:rules --project tri-thuc-lab-de-kiem-tra` (chạy trên máy Mac của Thầy qua Remote Control).
- `js/firebase-config.js` đã có cấu hình thật (apiKey, projectId...) — không phải placeholder.
- `ADMIN_EMAILS` hiện chỉ có `hcmtranle@gmail.com`. **Còn thiếu**: email của Cô Hương — khi Cô cho biết, thêm vào mảng này trong `js/firebase-config.js`, commit, push.

## Việc còn lại (pending)

1. Thêm email Cô Hương vào `ADMIN_EMAILS`.
2. Xác nhận lại trong Firebase Console rằng Authentication → Sign-in method → Email/Password đang bật (nhiều khả năng đã bật sẵn vì app Đề kiểm tra cũng dùng, nhưng chưa tự tay kiểm tra trực tiếp trong Console — ghi rõ ở đây để không suy diễn thiếu căn cứ).
3. Nhiệm vụ duy trì lâu dài: khi có dự án mới, hoặc một mục trong "Chưa rà soát" (`UNREVIEWED_REPOS` trong `js/projects-data.js`) được xác nhận là dự án chính thức — chuyển/thêm vào `PROJECTS`, commit, push.

## Các quyết định kiến trúc quan trọng (để không lặp lại sai lầm)

- **Không tạo project Firebase mới** — dùng chung project có sẵn, phân biệt bằng tên collection (`quanly_users`), vì tài khoản đã hết quota.
- **Không bao giờ ghi đè `firestore.rules` của project chung** mà không xem rules thật hiện tại trước — đã từng suýt làm sai nếu không xin Thầy chụp màn hình rules thật của app Đề kiểm tra trước khi deploy.
- Avatar: không dùng Firebase Storage — lưu ảnh đã resize nhỏ (base64) ngay trong Firestore, đủ cho nhóm nhỏ dùng nội bộ.
- Repo GitHub `hcmtranle/quanlyduan` do Thầy tự tạo thủ công trên github.com (session Claude Code không có quyền `gh api user/repos` tạo repo — bị từ chối 403, giới hạn quyền của GitHub App).
- Việc triển khai Vercel/Firebase CLI thực hiện trực tiếp trên máy Mac của Thầy (`macbookpro`) qua Remote Control, không phải trong container của Claude.

## Rà soát 2026-12-10 (nhóm Trường học & Giảng dạy)

- Đề kiểm tra: đã kiểm chứng qua hộp thư Gmail của Thầy rằng email xác nhận (15/11) và email đặt lại mật khẩu (15/11, 07/12) của Firebase đều về Hộp thư đến, không vào Spam. Đã chuyển email và thông báo lỗi xác thực sang tiếng Việt (`auth.languageCode='vi'` + bảng dịch mã lỗi) trong `trithuclab-home/dekiemtra/auth.js` và bản sao `trithuclab-dekiemtra/app/auth.js`. Còn: Thầy thử OCR ảnh đề thật, quyết định mở công khai.
- `api/dekiemtra-ocr.js`, `api/dekiemtra-fill.js` đang dùng `gemini-3.8-flash`. Mẫu mới nhất là `gemini-4-argon` nhưng chỉ có ở gói trả phí — chờ Thầy quyết định trước khi đổi.
- English Learning Lab: là bản MVP demo (`API_URL` chỉ lấy từ localStorage, tài khoản lưu trên thiết bị, Apps Script gọi `gemini-2.0-flash` đã ngừng). Đã sửa lỗi gửi hồ sơ thiếu trường name/email. Chờ Thầy xác nhận có làm tiếp.
- TKB cộng đồng: repo `tkb-multi` đúng là TKB đa trường (tkb.trithuclab.net). Danh mục việc còn thiếu nằm ở `tkb-multi/docs/YEU_CAU_CON_LAI.md`.
