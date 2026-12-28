/**
 * Xác thực, đăng ký, phân quyền admin / tài khoản con (member).
 * Lưu hồ sơ người dùng ở Firestore collection "users", khoá theo uid.
 */

let currentUser = null;
let currentProfile = null;

function switchAuthTab(tab) {
  document.getElementById('tab-login').classList.toggle('active', tab === 'login');
  document.getElementById('tab-register').classList.toggle('active', tab === 'register');
  document.getElementById('form-login').classList.toggle('hidden', tab !== 'login');
  document.getElementById('form-register').classList.toggle('hidden', tab !== 'register');
}

function setAuthMsg(elId, msg, ok) {
  const el = document.getElementById(elId);
  el.textContent = msg || '';
  el.classList.toggle('ok', !!ok);
}

async function handleRegister() {
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;
  const roleText = document.getElementById('reg-role').value.trim();
  setAuthMsg('register-msg', '');
  if (!name || !email || !password) { setAuthMsg('register-msg', 'Vui lòng nhập đủ họ tên, email và mật khẩu.'); return; }
  if (password.length < 6) { setAuthMsg('register-msg', 'Mật khẩu cần tối thiểu 6 ký tự.'); return; }
  const btn = document.getElementById('register-submit');
  btn.disabled = true; btn.textContent = 'Đang gửi...';
  try {
    const cred = await auth.createUserWithEmailAndPassword(email, password);
    await cred.user.updateProfile({ displayName: name });
    const isAdmin = ADMIN_EMAILS.includes(email.toLowerCase());
    await db.collection(USERS_COLLECTION).doc(cred.user.uid).set({
      name, email, roleText: roleText || '',
      role: isAdmin ? 'admin' : 'member',
      status: isAdmin ? 'approved' : 'pending',
      photoURL: null,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    });
    setAuthMsg('register-msg', 'Đăng ký thành công!', true);
  } catch (e) {
    setAuthMsg('register-msg', translateAuthError(e));
  } finally {
    btn.disabled = false; btn.textContent = 'Gửi đăng ký ✨';
  }
}

async function handleLogin() {
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  setAuthMsg('login-msg', '');
  if (!email || !password) { setAuthMsg('login-msg', 'Vui lòng nhập email và mật khẩu.'); return; }
  const btn = document.getElementById('login-submit');
  btn.disabled = true; btn.textContent = 'Đang đăng nhập...';
  try {
    await auth.signInWithEmailAndPassword(email, password);
  } catch (e) {
    setAuthMsg('login-msg', translateAuthError(e));
  } finally {
    btn.disabled = false; btn.textContent = 'Vào quản lý dự án 📋';
  }
}

function handleLogout() {
  auth.signOut();
}

async function handleForgotPassword() {
  const email = document.getElementById('login-email').value.trim();
  if (!email) {
    setAuthMsg('login-msg', 'Nhập email ở ô bên trên trước, rồi bấm "Quên mật khẩu?" để nhận link đặt lại.');
    return;
  }
  try {
    await auth.sendPasswordResetEmail(email);
    setAuthMsg('login-msg', `Đã gửi email đặt lại mật khẩu tới ${email}. Vui lòng kiểm tra hộp thư (kể cả mục Spam).`, true);
  } catch (e) {
    setAuthMsg('login-msg', translateAuthError(e));
  }
}

function translateAuthError(e) {
  const map = {
    'auth/email-already-in-use': 'Email này đã được đăng ký.',
    'auth/invalid-email': 'Email không hợp lệ.',
    'auth/weak-password': 'Mật khẩu quá yếu (tối thiểu 6 ký tự).',
    'auth/password-does-not-meet-requirements': 'Mật khẩu chưa đủ mạnh theo yêu cầu của hệ thống — hãy dùng ít nhất 8 ký tự, có chữ hoa, chữ thường và số.',
    'auth/user-not-found': 'Không tìm thấy tài khoản với email này.',
    'auth/wrong-password': 'Sai mật khẩu.',
    'auth/invalid-credential': 'Email hoặc mật khẩu không đúng.',
    'auth/too-many-requests': 'Thử sai quá nhiều lần, vui lòng thử lại sau.',
    'auth/operation-not-allowed': 'Hình thức đăng nhập này hiện chưa được bật trong hệ thống.',
    'auth/network-request-failed': 'Lỗi kết nối mạng — vui lòng kiểm tra Internet rồi thử lại.',
  };
  return (e && map[e.code]) || `Có lỗi xảy ra. Vui lòng thử lại.${e && e.code ? ` (mã lỗi: ${e.code})` : ''}`;
}

function showScreen(name) {
  document.getElementById('auth-screen').classList.toggle('hidden', name !== 'auth');
  document.getElementById('pending-screen').classList.toggle('hidden', name !== 'pending');
  document.getElementById('app').classList.toggle('hidden', name !== 'app');
}

auth.onAuthStateChanged(async (user) => {
  currentUser = user;
  if (!user) { currentProfile = null; showScreen('auth'); return; }

  let doc = await db.collection(USERS_COLLECTION).doc(user.uid).get();
  if (!doc.exists) {
    // Phòng trường hợp hồ sơ Firestore chưa được tạo (ví dụ tài khoản tạo thủ công trong Console)
    const isAdmin = ADMIN_EMAILS.includes((user.email || '').toLowerCase());
    await db.collection(USERS_COLLECTION).doc(user.uid).set({
      name: user.displayName || user.email, email: user.email, roleText: '',
      role: isAdmin ? 'admin' : 'member', status: isAdmin ? 'approved' : 'pending',
      photoURL: null, createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    });
    doc = await db.collection(USERS_COLLECTION).doc(user.uid).get();
  }
  currentProfile = { uid: user.uid, ...doc.data() };

  if (currentProfile.status !== 'approved') { showScreen('pending'); return; }

  showScreen('app');
  initAppUI();
});

// ---------- Quản trị tài khoản (chỉ admin) ----------

function isCurrentUserAdmin() {
  return !!(currentProfile && currentProfile.role === 'admin');
}

async function openAdminPanel() {
  if (!isCurrentUserAdmin()) { showToast('🔒', 'Chỉ quản trị viên mới dùng được mục này', 'warn'); return; }
  document.getElementById('admin-modal-overlay').classList.remove('hidden');
  toggleProfileMenu(true);
  const pendingBox = document.getElementById('admin-pending-list');
  const approvedBox = document.getElementById('admin-approved-list');
  pendingBox.innerHTML = '<p class="muted">Đang tải…</p>';
  approvedBox.innerHTML = '<p class="muted">Đang tải…</p>';
  try {
    const snap = await db.collection(USERS_COLLECTION).get();
    const all = snap.docs.map(d => ({ uid: d.id, ...d.data() }));
    const pending = all.filter(u => u.status === 'pending');
    const approved = all.filter(u => u.status === 'approved');

    pendingBox.innerHTML = pending.length ? pending.map(renderAdminRow).join('') : '<p class="muted">Không có yêu cầu nào đang chờ.</p>';
    approvedBox.innerHTML = approved.length ? approved.map(renderAdminRow).join('') : '<p class="muted">Chưa có tài khoản nào.</p>';
  } catch (e) {
    pendingBox.innerHTML = '<p class="muted">⚠️ Không tải được danh sách.</p>';
    approvedBox.innerHTML = '';
  }
}

function closeAdminPanel() { document.getElementById('admin-modal-overlay').classList.add('hidden'); }

function renderAdminRow(u) {
  const isSelf = u.uid === currentUser.uid;
  let actions = '';
  if (u.status === 'pending') {
    actions = `<button class="btn btn-sm btn-primary" onclick="approveUser('${u.uid}')">Phê duyệt</button>
               <button class="btn btn-sm" onclick="rejectUser('${u.uid}')">Từ chối</button>`;
  } else {
    actions = u.role === 'admin'
      ? (isSelf ? '' : `<button class="btn btn-sm" onclick="setUserRole('${u.uid}','member')">Bỏ quyền admin</button>`)
      : `<button class="btn btn-sm" onclick="setUserRole('${u.uid}','admin')">Cấp quyền admin</button>
         <button class="btn btn-sm" onclick="rejectUser('${u.uid}')">Khoá tài khoản</button>`;
  }
  const roleTag = u.role === 'admin' ? ' · <strong>Admin</strong>' : '';
  return `<div class="admin-row">
    ${avatarHtml(u, 32)}
    <div class="admin-row-info">
      <div class="admin-row-name">${escapeHtml(u.name || u.email)}${roleTag}</div>
      <div class="admin-row-meta">${escapeHtml(u.email)}${u.roleText ? ' · ' + escapeHtml(u.roleText) : ''}</div>
    </div>
    <div class="admin-row-actions">${actions}</div>
  </div>`;
}

async function approveUser(uid) {
  await db.collection(USERS_COLLECTION).doc(uid).update({ status: 'approved' });
  showToast('✅', 'Đã phê duyệt tài khoản', 'info');
  openAdminPanel();
}
async function rejectUser(uid) {
  await db.collection(USERS_COLLECTION).doc(uid).update({ status: 'pending', role: 'member' });
  showToast('🔒', 'Đã khoá / chuyển về chờ duyệt', 'info');
  openAdminPanel();
}
async function setUserRole(uid, role) {
  await db.collection(USERS_COLLECTION).doc(uid).update({ role });
  showToast('✅', 'Đã cập nhật quyền', 'info');
  openAdminPanel();
}

function escapeHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function showToast(icon, msg, type) {
  const wrap = document.getElementById('toast-wrap');
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<span>${icon}</span><span>${escapeHtml(msg)}</span>`;
  wrap.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}
