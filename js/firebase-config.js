/**
 * CẤU HÌNH FIREBASE — Thầy cần điền đủ 6 dòng dưới đây.
 * Lấy từ: Firebase Console → ⚙️ Project settings → mục "Your apps" → Web app → SDK setup and configuration.
 * Đây KHÔNG phải khoá bí mật — đây là cấu hình công khai của ứng dụng web, an toàn khi đưa lên GitHub.
 * Việc kiểm soát truy cập thật sự nằm ở Firestore Security Rules (xem file firestore.rules).
 */
const firebaseConfig = {
  apiKey: "DIEN_API_KEY_VAO_DAY",
  authDomain: "DIEN_AUTH_DOMAIN_VAO_DAY",
  projectId: "DIEN_PROJECT_ID_VAO_DAY",
  storageBucket: "DIEN_STORAGE_BUCKET_VAO_DAY",
  messagingSenderId: "DIEN_SENDER_ID_VAO_DAY",
  appId: "DIEN_APP_ID_VAO_DAY",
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

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();
