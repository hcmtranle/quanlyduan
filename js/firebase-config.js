/**
 * CẤU HÌNH FIREBASE — Thầy cần điền đủ 6 dòng dưới đây.
 *
 * Dùng chung một Firebase project đã có sẵn (ví dụ project đang chạy cho trang
 * Đề kiểm tra — trithuclab-dekiemtra): vào Firebase Console → chọn đúng project đó
 * → ⚙️ Project settings → mục "Your apps" → bấm "Add app" → chọn Web (</>) → đặt tên
 * riêng (ví dụ "quanly-du-an") → Register app → Firebase sẽ hiện đoạn cấu hình, điền vào đây.
 * Không cần tạo project Firebase mới.
 *
 * Đây KHÔNG phải khoá bí mật — đây là cấu hình công khai của ứng dụng web, an toàn khi đưa lên GitHub.
 * Việc kiểm soát truy cập thật sự nằm ở Firestore Security Rules (xem file firestore.rules).
 */
const firebaseConfig = {
  apiKey: "AIzaSyCkB_-ArY9fDZESQZJtiqmTimmhnJ6tDjo",
  authDomain: "tri-thuc-lab-de-kiem-tra.firebaseapp.com",
  projectId: "tri-thuc-lab-de-kiem-tra",
  storageBucket: "tri-thuc-lab-de-kiem-tra.firebasestorage.app",
  messagingSenderId: "207097094473",
  appId: "1:207097094473:web:3f3308bfd3f1414df3ba98",
};

/**
 * Danh sách email được cấp quyền admin ngay khi đăng ký (không cần ai phê duyệt).
 * Thầy Tạo đã có sẵn. Khi Cô Hương đăng ký, thêm email của Cô vào đây rồi lưu lại.
 * Mọi email khác khi đăng ký sẽ ở trạng thái "chờ phê duyệt" cho đến khi một admin chấp thuận.
 */
const ADMIN_EMAILS = [
  "hcmtranle@gmail.com",
  // "email-cua-co-huong@gmail.com",
];

/**
 * Tên collection Firestore dùng riêng cho dashboard này.
 * Đặt tên có tiền tố "quanly_" để không trùng/đụng dữ liệu của các dự án khác
 * nếu Thầy dùng CHUNG một Firebase project cho nhiều ứng dụng.
 */
const USERS_COLLECTION = 'quanly_users';

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();
