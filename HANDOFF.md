# File bàn giao — Dashboard Quản Lý Dự Án (quanlyduan)

Ghi lại cho các phiên làm việc Claude Code sau này (hoặc cho Thầy Tạo / Cô Hương tra cứu lại), để không phải dò lại từ đầu.

## Trạng thái hiện tại (cập nhật 2026-12-07)

- **Đã triển khai thật, đang chạy**, không còn là bản nháp.
- Repo GitHub: `hcmtranle/quanlyduan` (nhánh `main`).
- Vercel: project `quanlyduan` dưới tài khoản Vercel `hcmtranle` (scope `hcmtranle1`), kết nối trực tiếp với repo GitHub — push lên `main` là tự động deploy lại, không cần làm gì thêm.
- Link tạm (luôn hoạt động): https://quanlyduan-ashen.vercel.app
- Domain chính thức: `quanly.trithuclab.net` — đã gắn vào project trên Vercel, **đang chờ Thầy thêm 1 bản ghi CNAME trên Mắt Bão**:
  - Tên/Host: `quanly`
  - Giá trị: `843816ff46b2de11.vercel-dns-017.com.`
- Backend: Firebase (Authentication Email/Password + Firestore), dùng **chung** project Firebase `tri-thuc-lab-de-kiem-tra` với app "Đề kiểm tra" đã có từ trước — KHÔNG phải project riêng (vì tài khoản Google của Thầy đã hết quota tạo project Firebase mới).
- Để tách dữ liệu an toàn với app Đề kiểm tra: dashboard này dùng collection Firestore riêng tên `quanly_users` (app kia dùng `/users/{uid}`). Hai collection độc lập, không đụng nhau.
- `firestore.rules` trong repo là **bản đã ghép**: giữ nguyên rules của app Đề kiểm tra + thêm rules riêng cho `quanly_users`. Đã deploy thật lên Firebase bằng `firebase deploy --only firestore:rules --project tri-thuc-lab-de-kiem-tra` (chạy trên máy Mac của Thầy qua Remote Control).
- `js/firebase-config.js` đã có cấu hình thật (apiKey, projectId...) — không phải placeholder.
- `ADMIN_EMAILS` hiện chỉ có `hcmtranle@gmail.com`. **Còn thiếu**: email của Cô Hương — khi Cô cho biết, thêm vào mảng này trong `js/firebase-config.js`, commit, push.

## Việc còn lại (pending)

1. Thầy thêm bản ghi CNAME ở Mắt Bão như trên để domain `quanly.trithuclab.net` hoạt động (chưa làm tại thời điểm ghi file này).
2. Thêm email Cô Hương vào `ADMIN_EMAILS`.
3. Xác nhận lại trong Firebase Console rằng Authentication → Sign-in method → Email/Password đang bật (nhiều khả năng đã bật sẵn vì app Đề kiểm tra cũng dùng, nhưng chưa tự tay kiểm tra trực tiếp trong Console — ghi rõ ở đây để không suy diễn thiếu căn cứ).
4. Nhiệm vụ duy trì lâu dài: khi có dự án mới, hoặc một mục trong "Chưa rà soát" (`UNREVIEWED_REPOS` trong `js/projects-data.js`) được xác nhận là dự án chính thức — chuyển/thêm vào `PROJECTS`, commit, push.

## Các quyết định kiến trúc quan trọng (để không lặp lại sai lầm)

- **Không tạo project Firebase mới** — dùng chung project có sẵn, phân biệt bằng tên collection (`quanly_users`), vì tài khoản đã hết quota.
- **Không bao giờ ghi đè `firestore.rules` của project chung** mà không xem rules thật hiện tại trước — đã từng suýt làm sai nếu không xin Thầy chụp màn hình rules thật của app Đề kiểm tra trước khi deploy.
- Avatar: không dùng Firebase Storage — lưu ảnh đã resize nhỏ (base64) ngay trong Firestore, đủ cho nhóm nhỏ dùng nội bộ.
- Repo GitHub `hcmtranle/quanlyduan` do Thầy tự tạo thủ công trên github.com (session Claude Code không có quyền `gh api user/repos` tạo repo — bị từ chối 403, giới hạn quyền của GitHub App).
- Việc triển khai Vercel/Firebase CLI thực hiện trực tiếp trên máy Mac của Thầy (`macbookpro`) qua Remote Control, không phải trong container của Claude.
