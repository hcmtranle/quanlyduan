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
- `ADMIN_EMAILS` **đã có đủ cả hai** (`hcmtranle@gmail.com` và `huongtranq12@gmail.com`) — mục này trước đây ghi nhầm là còn thiếu, đã kiểm tra lại trực tiếp trong mã nguồn ngày 24/12/2026 và xác nhận đã xong từ trước, chỉ là ghi chú bàn giao chưa cập nhật theo.

## Cập nhật 24/12/2026 — Rà soát toàn bộ danh mục dự án

Đã rà từng repo trong 36 mục "chưa rà soát" (đọc trực tiếp README/mã nguồn, không suy diễn theo tên) và được Thầy Tạo xác nhận các điểm sau:

- 3 dự án chuyển từ "cần xác nhận" sang "đang hoạt động": TKB Trường TH Trần Quốc Toản, Lọc sách lấy phân phối chương trình (gộp chung với bản thử nghiệm trước đó `locdulieusachgiaokhoaroitaotrochoi`), English Learning Lab.
- Gỡ bỏ "Sysfinance" khỏi danh sách dự án theo yêu cầu của Thầy.
- "Người lái đò – Điểm danh vui": Thầy chủ động để việc triển khai công khai (Vercel/Netlify) vào kế hoạch làm sau, chưa deploy ngay — giữ nguyên trạng thái dự thảo.
- Phần lớn 36 repo trong `UNREVIEWED_REPOS` đã xác định được là phiên bản cũ/trùng lặp của các dự án đang hoạt động (đánh dấu `archived: true` kèm ghi chú cụ thể), theo 4 nhóm chính: Dashboard quản lý cũ, các bản thử nghiệm Thời khóa biểu cũ, các bản thử nghiệm công cụ lớp học của Cô Hương, và các bản sao lưu cũ của SmartSchool/Tử vi & Thần số học.
- Còn 2 mục chưa chốt, cần theo dõi tiếp: `lop-hoc-thong-minh-xem-truoc` (cập nhật rất gần đây, trùng ngày với Sổ liên lạc thông minh — cần Cô Hương xác nhận có phải bản xem trước song song không) và `stock-tracker-api` (còn hoạt động độc lập hay đã được Mstock thay thế).
- Phát hiện thêm, **chưa rà soát**: có ít nhất 8 repo hoàn toàn chưa được liệt kê ở đâu trong hệ thống theo dõi — `phieuhoctap`, `my-ai-bridge`, `khamphabanthan`, `truonghoc5-redirect`, `edustudio-redirect`, `locdulieusachgiaokhoa`, `locdulieu-sgk`, và repo `mstock` cũ (khác với `mstock-app` đang dùng chính thức, nhưng vẫn còn được cập nhật). Cần một đợt rà soát riêng cho nhóm này.

## Cập nhật 24/12/2026 (buổi sáng) — Thêm dự án "Tạo Phiếu Dự Giờ tự động"

- Đã thêm vào `PROJECTS` (id `phieu-du-gio`, nhóm Trường học & Giảng dạy, trạng thái "Đang phát triển") kèm link ứng dụng Apps Script (`/exec`) và link mã nguồn.
- Ứng dụng: Apps Script (Code.gs + index.html), OCR bằng Drive API v3, Gemini API, xuất PDF/DOCX 2 mặt A4. Chưa có repo GitHub — mã nguồn nằm trong dự án Apps Script.
- Trạng thái: **phiên bản 4.0 (24/12/2026, buổi sáng)** đã giao cho Thầy: bỏ DocumentApp, tự dựng DOCX bằng OOXML thuần JS (lõi `PDG` dùng chung cho Code.gs và bản xem trước trong index.html); xuất PDF bằng cách tải DOCX lên Drive → chuyển Google Docs → `getAs('application/pdf')`, tự đếm số trang, thu nhỏ rồi thử lại nếu quá 2 trang.
- Định dạng đã chốt: Times New Roman; lề trên 2 cm, dưới 2 cm, trái 3 cm, phải 2 cm; phần mẫu giãn dòng single, nội dung tạo sinh 1.2; chữ đen; nội dung tạo sinh không in đậm; header căn giữa, không xuống dòng; "Người dạy/Người dự giờ" không gạch chân; thêm cụm "DUYỆT CỦA BAN GIÁM HIỆU / KT. HIỆU TRƯỞNG / PHÓ HIỆU TRƯỞNG" (tên ký để trống nếu không nhập); trang 1 tự chọn cỡ chữ lớn nhất vừa trang rồi chia đều phần dư vào chiều cao các hàng.
- Gemini: mặc định `gemini-3.8-flash` (đã xác minh trên trang ai.google.dev), dự phòng `gemini-3.6-flash`, `gemini-2.5-flash`. Lần trước em từng khẳng định sai là mô hình này không tồn tại — đã đính chính.
- Giới hạn đã biết: đã kiểm bằng LibreOffice (cùng số liệu chữ với Times New Roman) và xác nhận regex đếm trang trên PDF mẫu của Google; **chưa chạy được trên Apps Script/Google Docs thật** nên cần Thầy chạy thử. Mẫu gốc có chữ "tác dụng DG" (có thể là lỗi gõ của mẫu) — giữ nguyên theo mẫu.
- Tệp: `/mnt/user-data/outputs/phieu-du-gio/` (Code.gs, index.html; bản cũ v3 ở `_ban_cu_v3/`). **Chờ Thầy chạy thử và xác nhận** trước khi chuyển sang "active".

## Cập nhật 27/12/2026: mục "Duyệt tài khoản"

- Mã ở `js/duyet.js`, mục đầu tiên ở thanh bên trái, chỉ quản trị viên thấy. Gom tài khoản của Đề kiểm tra (`users`), Học ngoại ngữ (`ngoaingu_access`), Bài học tương tác (`baihoc_gv`), Quản lý dự án (`quanly_users`) và Thời khoá biểu (Apps Script riêng, nhập mật khẩu quản trị một lần mỗi phiên).
- Không đổi `firestore.rules`. Bộ quyền chỉ cho `hcmtranle@gmail.com` đã xác nhận email duyệt ba trang ngoài trang này; quản trị viên khác chỉ duyệt được Quản lý dự án.
- Học ngoại ngữ chỉ có nút Duyệt, vì bộ quyền đang chạy chỉ cho chuyển từ chờ duyệt sang đã duyệt. Muốn từ chối, thu hồi thì phải sửa quyền.
- Từ chối hoặc thu hồi ở Quản lý dự án ghi `status: rejected`; mục "Quản trị tài khoản" cũ (trong ảnh đại diện) vẫn dùng để cấp, bỏ quyền admin.
- `js/avatar.js`: chỉ nhận ảnh đại diện đúng dạng ảnh. Trước đó người đăng ký có thể chèn mã vào trang quản trị qua trường `photoURL`.
- Chưa nối: Phiếu ôn tập AI (không có bước duyệt, chỉ khoá), Kho bài giảng, Sổ liên lạc thông minh (Apps Script riêng, mã máy chủ không có trong GitHub đã xem).

## Cập nhật 28/12/2026: Kho Apps Script

- Thêm mục "Kho Apps Script" (`js/appscript-data.js`, hàm `renderAppScript` trong `js/app.js`): 58 dự án. Nguồn: Google Drive, `clasp` trên MacBook, các tệp `.clasp.json` và hai script gắn trong Sheet biết từ hồ sơ khác. Script gắn trong Sheets/Docs/Forms khác có thể còn sót.
- Thêm 11 thẻ dự án và 2 liên kết vào thẻ SmartSchool. Thẻ "Cần Thầy/Cô xác nhận" là ứng dụng chưa rõ còn dùng.
- Đã gọi thử 36 đường dẫn web app. "Mở được" nghĩa là máy chủ trả về trang, chưa phải đã thử từng chức năng.
- Repo này công khai: chỉ ghi liên kết đã rà soát, không ghi liên kết web app chứa dữ liệu cá nhân. Dòng ghi "Liên kết giữ riêng" là cố ý bỏ trống.
- "Thời khóa biểu – đang chạy" mở ra trang trắng vì `Timetable.html` trống. Chưa sửa.
- Thầy chốt đang dùng 3 TKB: Trương Định, Trần Quốc Toản, TKB theo nhu cầu. Ba TKB Apps Script cũ chuyển sang mục "Dự án cũ, chưa xác định" (cờ `cu: true`), chưa xoá gì.
- Nguyên tắc của Thầy Cô: dữ liệu cá nhân chỉ tài khoản quản trị được xem. Đã khoá Module 8, dashboard-scraper, hcmtranle Dashboard (quyền "chỉ mình tôi") và bắt buộc khoá truy cập cho các chức năng cá nhân của Dashboard Yourfriend.ai. Khi triển khai lại các dự án này, giữ nguyên quyền đó.

## Việc còn lại (pending)

1. Xác nhận lại trong Firebase Console rằng Authentication → Sign-in method → Email/Password đang bật (nhiều khả năng đã bật sẵn vì app Đề kiểm tra cũng dùng, nhưng chưa tự tay kiểm tra trực tiếp trong Console — ghi rõ ở đây để không suy diễn thiếu căn cứ).
2. Rà soát 8 repo hoàn toàn chưa được liệt kê (xem mục "Cập nhật 24/12/2026" ở trên).
3. Chốt trạng thái mục còn treo: `stock-tracker-api`. (`lop-hoc-thong-minh-xem-truoc` đã rõ, 27/12/2026: đây là mã đang chạy của app.trithuclab.com trên Netlify, KHÔNG xoá; đã gắn vào thẻ "Quản lí lớp học thông minh" và gỡ khỏi mục "Cần xoá".)
4. Nhiệm vụ duy trì lâu dài: khi có dự án mới, hoặc một mục trong "Chưa rà soát" (`UNREVIEWED_REPOS` trong `js/projects-data.js`) được xác nhận là dự án chính thức — chuyển/thêm vào `PROJECTS`, commit, push.

## Các quyết định kiến trúc quan trọng (để không lặp lại sai lầm)

- **Không tạo project Firebase mới** — dùng chung project có sẵn, phân biệt bằng tên collection (`quanly_users`), vì tài khoản đã hết quota.
- **Không bao giờ ghi đè `firestore.rules` của project chung** mà không xem rules thật hiện tại trước — đã từng suýt làm sai nếu không xin Thầy chụp màn hình rules thật của app Đề kiểm tra trước khi deploy.
- Avatar: không dùng Firebase Storage — lưu ảnh đã resize nhỏ (base64) ngay trong Firestore, đủ cho nhóm nhỏ dùng nội bộ.
- Repo GitHub `hcmtranle/quanlyduan` do Thầy tự tạo thủ công trên github.com (session Claude Code không có quyền `gh api user/repos` tạo repo — bị từ chối 403, giới hạn quyền của GitHub App).
- Việc triển khai Vercel/Firebase CLI thực hiện trực tiếp trên máy Mac của Thầy (`macbookpro`) qua Remote Control, không phải trong container của Claude.
