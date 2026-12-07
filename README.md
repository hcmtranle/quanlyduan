# Quản Lý Dự Án — Tri Thức Lab

Dashboard tổng quản lý tập trung toàn bộ dự án của Thầy Lê Thành Tạo và Cô Trần Thị Thu Hương: đăng nhập theo phân quyền admin / tài khoản con, avatar cá nhân, danh mục đầy đủ các dự án đang chạy trên các nền tảng (trithuclab.net, Vercel, Apps Script…), và một kênh để nhờ Claude hỗ trợ trực tiếp ngay từ một thẻ dự án.

Đây là trang tĩnh (HTML/CSS/JS thuần, không cần build), dùng Firebase (Authentication + Firestore) làm nơi lưu tài khoản.

---

## 1. Thiết lập Firebase (một lần)

Vì tài khoản Google của Thầy đã đạt giới hạn số project Firebase, dashboard này **dùng chung một Firebase project đã có sẵn** (ví dụ project đang chạy cho trang Đề kiểm tra — trithuclab-dekiemtra) thay vì tạo project riêng. Dữ liệu được tách riêng bằng cách đặt tên collection Firestore khác (`quanly_users`), không đụng đến dữ liệu của dự án kia.

1. Vào [Firebase Console](https://console.firebase.google.com) → chọn đúng project Firebase đang dùng cho trang Đề kiểm tra (hoặc một project khác Thầy muốn dùng chung).
2. Vào **Build → Authentication → Sign-in method** — nếu **Email/Password** chưa bật thì bật lên (nhiều khả năng đã bật sẵn vì trang Đề kiểm tra cũng dùng Firebase Auth).
3. Vào **Build → Firestore Database** — nếu project đã có Firestore (Production mode) thì bỏ qua bước này.
4. Vào **Project settings** (⚙️ ở góc trên trái) → mục **Your apps** → bấm **Add app** → chọn **Web (`</>`)** → đặt tên riêng cho app này (ví dụ `quanly-du-an`, KHÁC với tên app của trang Đề kiểm tra) → **Register app**. Firebase sẽ hiện một đoạn cấu hình (`apiKey`, `authDomain`, `projectId`…) — đây là app/cấu hình riêng của dashboard, dù chung project.
5. Mở file `js/firebase-config.js` trong repo này, điền đúng 6 giá trị đó vào `firebaseConfig`.
6. Trong cùng file, mục `ADMIN_EMAILS`: email của Thầy Tạo (`hcmtranle@gmail.com`) đã có sẵn. Thêm email của Cô Hương vào danh sách này rồi lưu lại — hai email trong danh sách sẽ tự động có quyền admin ngay khi đăng ký, không cần ai phê duyệt.
7. Vào **Firestore Database → Rules**:
   - Nếu project **chưa có rules riêng nào khác** (project mới hoặc chưa ai chỉnh rules): xoá nội dung mặc định, dán toàn bộ nội dung file `firestore.rules` trong repo này vào, bấm **Publish**.
   - Nếu project **đã có rules cho dự án khác** (ví dụ trang Đề kiểm tra đã có sẵn rules riêng): **không xoá rules cũ** — chỉ copy khối `match /quanly_users/{userId} { ... }` cùng hàm `isAdminQ()` trong file `firestore.rules` của repo này, dán thêm vào bên trong khối `match /databases/{database}/documents { ... }` đã có, rồi **Publish**. Chi tiết đã ghi chú ngay đầu file `firestore.rules`.
8. Commit và push lại thay đổi ở `js/firebase-config.js` lên GitHub (Vercel sẽ tự triển khai lại).

> `firebaseConfig` không phải khoá bí mật — đây là cấu hình công khai của ứng dụng web, an toàn khi đưa lên GitHub. Việc kiểm soát ai được đọc/ghi dữ liệu nằm ở `firestore.rules`, và dữ liệu của dashboard này nằm trong collection `quanly_users` riêng, tách biệt với các dự án khác dùng chung project.

---

## 2. Triển khai lên Vercel — ĐÃ HOÀN TẤT

Dashboard đã được triển khai lên Vercel (project `quanlyduan`, tài khoản `hcmtranle`), kết nối trực tiếp với repo GitHub `hcmtranle/quanlyduan` — mỗi lần push lên nhánh `main`, Vercel tự động deploy lại.

- Link tạm thời (luôn hoạt động): https://quanlyduan-ashen.vercel.app
- Domain chính thức đang chờ DNS: `quanly.trithuclab.net`

Domain `quanly.trithuclab.net` đã được gắn vào project trên Vercel. Việc còn lại: thêm **một bản ghi DNS** trên **Mắt Bão** (nơi quản lý DNS của `trithuclab.net`):

- Loại: `CNAME`
- Tên/Host: `quanly`
- Giá trị (TTL mặc định): `843816ff46b2de11.vercel-dns-017.com.`

Sau khi thêm, chờ DNS cập nhật (thường vài phút đến vài giờ) — Vercel sẽ tự nhận diện và cấp SSL (HTTPS) cho domain, không cần làm gì thêm. Có thể kiểm tra bằng lệnh `npx vercel domains inspect quanly.trithuclab.net` trong thư mục dự án.

> Nếu sau này cần tạo lại từ đầu trên một tài khoản Vercel khác: **Add New → Project** → chọn repo `hcmtranle/quanlyduan` → **Import** → đây là trang tĩnh nên không cần cấu hình Build Command/Output Directory — bấm **Deploy**, rồi lặp lại bước thêm domain như trên.

---

## 3. Dùng lần đầu

1. Mở `quanly.trithuclab.net` (hoặc link Vercel tạm thời trước khi gắn domain) → tab **Đăng ký tài khoản** → đăng ký bằng email đã có trong `ADMIN_EMAILS` → vào thẳng dashboard với quyền admin.
2. Người khác (giáo viên, cộng tác viên, người thân…) đăng ký bằng email riêng của họ → vào màn "Đang chờ phê duyệt".
3. Admin vào menu avatar (góc trên phải) → **🛡️ Quản trị tài khoản** → **Phê duyệt** hoặc **Từ chối** từng yêu cầu, hoặc cấp/bỏ quyền admin cho tài khoản đã kích hoạt.
4. Mỗi người có thể đổi ảnh đại diện qua menu avatar → **🖼️ Đổi ảnh đại diện**. Chưa có ảnh thì hệ thống tự hiện vòng tròn màu với chữ cái đầu tên, giống cách Google/Facebook/Claude vẫn làm.

---

## 4. Cách "Nhờ Claude hỗ trợ" một dự án

Bấm nút **🤝 Nhờ Claude** trên thẻ dự án → một đoạn ngữ cảnh (tên dự án, repo, link triển khai, tình trạng) được dựng sẵn. Gõ yêu cầu cụ thể vào ô bên dưới, bấm **📋 Sao chép ngữ cảnh**, rồi **Mở Claude Code ↗** và dán vào khung chat của một phiên làm việc mới — Claude nhận diện đúng dự án ngay, không cần giải thích lại từ đầu.

---

## 5. Bổ sung / cập nhật dự án

Toàn bộ danh mục nằm trong `js/projects-data.js`:

- `PROJECTS`: 22 dự án chính thức, đã phân loại theo nhóm (`PROJECT_GROUPS`), kèm trạng thái, link, ghi chú việc còn lại.
- `UNREVIEWED_REPOS`: các repo GitHub khác chưa được xác nhận/phân loại (bản cũ, bản thử nghiệm) — liệt kê để không bỏ sót, hiển thị ở mục "🗂️ Chưa rà soát" trong dashboard.

Khi có dự án mới, hoặc một mục trong "Chưa rà soát" được xác nhận là dự án chính thức: thêm/sửa một phần tử trong `PROJECTS` (và xoá khỏi `UNREVIEWED_REPOS` nếu có), commit, push — Claude sẽ làm việc này trực tiếp khi được nhắn trong một phiên làm việc.

---

## 6. Giới hạn hiện tại (cần biết trước khi dùng)

- Ảnh đại diện lưu dạng ảnh đã nén nhỏ (base64) ngay trong hồ sơ Firestore — phù hợp cho một nhóm nhỏ dùng nội bộ, không phù hợp nếu sau này mở rộng cho rất nhiều người dùng cùng lúc.
- `firestore.rules` được viết ở mức phù hợp cho một đội nhỏ, tin cậy lẫn nhau (gia đình/đồng nghiệp thân cận) — không phải mức bảo mật cho một dịch vụ công khai, nhiều người lạ đăng ký.
- Dữ liệu dự án (`PROJECTS`, `UNREVIEWED_REPOS`) là danh mục tĩnh trong mã nguồn, không tự động dò quét GitHub — cập nhật bằng cách sửa file và push lại.
