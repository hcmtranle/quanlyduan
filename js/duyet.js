/**
 * Mục "Duyệt tài khoản": gom tài khoản đăng ký của các trang vào một chỗ.
 *
 * - Bốn trang dùng chung Firebase (NGUON_FIREBASE) đọc, ghi thẳng Firestore bằng tài khoản đang đăng nhập.
 *   Quyền thật do firestore.rules quyết định; ở đây chỉ ẩn hiện nút cho khớp với bộ quyền đó.
 * - Thời khoá biểu lưu tài khoản ở Apps Script riêng, nên cần đăng nhập quản trị của trang đó một lần mỗi phiên.
 *
 * Mỗi nguồn trả về các dòng cùng dạng: { nguon, id, ten, email, phu, tt, luc, nhan }
 * với tt là 'cho' | 'duyet' | 'tuchoi'.
 */

const EMAIL_QUAN_TRI_CHUNG = 'hcmtranle@gmail.com'; // email duy nhất mà firestore.rules cho duyệt ba trang ngoài trang này
const TKB_API = 'https://script.google.com/macros/s/AKfycbx1ogY2E4zNazriUgbur6Gg7tDmTkkfWmj7IPEIVfCn2N9XkIMXT5PCxPh3aR3m5P3Ktg/exec';
const TKB_KHOA_PHIEN = 'qld_tkb_token'; // sessionStorage: đóng tab là hết

const TT_VAO = { pending: 'cho', approved: 'duyet', rejected: 'tuchoi', cho: 'cho', duyet: 'duyet', tuchoi: 'tuchoi', active: 'duyet' };

// duoc: từ trạng thái nào được chuyển sang những trạng thái nào (theo firestore.rules đang chạy).
const NGUON_FIREBASE = {
  dekiemtra: {
    ten: 'Đề kiểm tra', bang: 'users', trang: 'https://www.trithuclab.com/dekiemtra', chung: true,
    doc: d => ({ ten: d.displayName, tt: d.status, luc: d.createdAt }),
    ghi: tt => ({ status: { duyet: 'approved', tuchoi: 'rejected' }[tt] }),
    duoc: { cho: ['duyet', 'tuchoi'], duyet: ['tuchoi'], tuchoi: ['duyet'] },
  },
  ngoaingu: {
    ten: 'Học ngoại ngữ', bang: 'ngoaingu_access', trang: 'https://www.trithuclab.com/ngoaingu#/admin', chung: true,
    doc: d => ({ tt: d.status, luc: d.createdAt }),
    ghi: () => ({ status: 'approved', reviewedAt: firebase.firestore.FieldValue.serverTimestamp() }),
    duoc: { cho: ['duyet'], duyet: [], tuchoi: [] },
  },
  baihoc: {
    ten: 'Bài học tương tác', bang: 'baihoc_gv', trang: 'https://www.trithuclab.com/baihoc#/quan-tri/gv', chung: true,
    doc: d => ({ ten: d.ten, tt: d.trang, luc: d.luc }),
    ghi: tt => ({ trang: tt }),
    duoc: { cho: ['duyet', 'tuchoi'], duyet: ['tuchoi'], tuchoi: ['duyet'] },
  },
  quanly: {
    ten: 'Quản lý dự án', bang: USERS_COLLECTION, trang: '', chung: false,
    doc: d => ({ ten: d.name, tt: d.status, luc: d.createdAt, phu: d.role === 'admin' ? 'Quản trị viên' : d.roleText, admin: d.role === 'admin' }),
    ghi: tt => (tt === 'duyet' ? { status: 'approved' } : { status: 'rejected', role: 'member' }),
    duoc: { cho: ['duyet', 'tuchoi'], duyet: ['tuchoi'], tuchoi: ['duyet'] },
  },
};
const TEN_NGUON = { ...Object.fromEntries(Object.entries(NGUON_FIREBASE).map(([k, n]) => [k, n.ten])), tkb: 'Thời khoá biểu' };

const TRANG_NGOAI = [
  ['Phiếu ôn tập AI', 'Đăng nhập bằng Google là dùng được ngay, không có bước duyệt. Quản trị có thể khoá tài khoản trong trang đó.'],
  ['Kho bài giảng', 'Có đăng ký, lưu ở hệ thống riêng, chưa nối vào đây.'],
  ['Sổ liên lạc thông minh', 'Chạy trên hệ thống riêng, chưa nối vào đây.'],
];

const trangThaiDau = () => ({ dong: [], loi: {}, dangTai: false, taiThem: false, daTai: false, luc: null, tab: 'cho', nguon: '' });
const duyet = trangThaiDau();

const laQuanTriChung = () => !!currentUser && currentUser.emailVerified && (currentUser.email || '').toLowerCase() === EMAIL_QUAN_TRI_CHUNG;
const laMs = t => (!t ? 0 : typeof t.toMillis === 'function' ? t.toMillis() : new Date(t).getTime() || 0);
const tkbToken = () => { try { return sessionStorage.getItem(TKB_KHOA_PHIEN) || ''; } catch (e) { return ''; } };
function datTkbToken(t) { try { t ? sessionStorage.setItem(TKB_KHOA_PHIEN, t) : sessionStorage.removeItem(TKB_KHOA_PHIEN); } catch (e) { /* trình duyệt chặn lưu */ } }

function demChoDuyet() { return duyet.dong.filter(r => r.tt === 'cho').length; }

// ---------- Đọc dữ liệu ----------

async function docFirebase(ma) {
  const n = NGUON_FIREBASE[ma];
  const snap = await db.collection(n.bang).get();
  return snap.docs.map(s => {
    const d = s.data(), r = n.doc(d);
    return { nguon: ma, id: s.id, email: d.email || '', ten: r.ten || '', phu: r.phu || '', tt: TT_VAO[r.tt] || 'cho', luc: laMs(r.luc), admin: !!r.admin };
  });
}

async function goiTkb(action, data) {
  const res = await fetch(TKB_API, {
    method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action, token: tkbToken(), ...data }),
  });
  const j = await res.json();
  if (!j.ok) {
    if (/hết hạn, hãy đăng nhập lại/.test(j.error || '')) datTkbToken('');
    throw new Error(j.error || 'Thời khoá biểu báo lỗi.');
  }
  return j.data;
}

async function docTkb() {
  if (!tkbToken()) return [];
  const d = await goiTkb('listUsers');
  const ten = Object.fromEntries(d.users.map(u => [u.email, u.schoolName]));
  const yeuCau = (ds, viec, nhan) => ds.map(e => ({ nguon: 'tkb', id: e, email: e, ten: ten[e] || '', phu: '', tt: 'cho', luc: 0, viec, nhan }));
  return [
    ...d.users.map(u => ({ nguon: 'tkb', id: u.email, email: u.email, ten: u.schoolName || '', phu: u.licenseExpires ? `Hạn dùng đến ${ngayVn(u.licenseExpires)}` : '', tt: TT_VAO[u.status] || 'cho', luc: laMs(u.createdAt) })),
    ...yeuCau(d.resets, 'approveReset', 'Quên mật khẩu'),
    ...yeuCau(d.renewals, 'approveRenew', 'Xin gia hạn'),
  ];
}

async function taiDuyet() {
  if (!isCurrentUserAdmin()) return;
  if (duyet.dangTai) { duyet.taiThem = true; return; }
  const uid = currentUser.uid;
  duyet.dangTai = true;
  veDuyet();
  const ma = Object.keys(NGUON_FIREBASE).filter(k => !NGUON_FIREBASE[k].chung || laQuanTriChung());
  const viec = [...ma.map(k => [k, docFirebase(k)]), ['tkb', docTkb()]];
  const kq = await Promise.allSettled(viec.map(v => v[1]));
  if (!currentUser || currentUser.uid !== uid) return; // đã đăng xuất hoặc đổi tài khoản trong lúc tải
  duyet.loi = {};
  // Nguồn nào lỗi thì giữ danh sách cũ của nguồn đó, không làm mất các nguồn còn lại.
  duyet.dong = kq.flatMap((k, i) => {
    if (k.status === 'fulfilled') return k.value;
    duyet.loi[viec[i][0]] = viec[i][0] === 'tkb' ? k.reason.message : k.reason.code === 'permission-denied' ? 'Tài khoản đang đăng nhập không có quyền xem.' : 'Chưa tải được, hãy kiểm tra mạng rồi bấm Tải lại.';
    return duyet.dong.filter(r => r.nguon === viec[i][0]);
  });
  duyet.dangTai = false;
  duyet.daTai = true;
  duyet.luc = new Date();
  renderSidebar();
  veDuyet();
  if (duyet.taiThem) { duyet.taiThem = false; await taiDuyet(); }
}

// Đăng xuất thì xoá sạch danh sách và phiên Thời khoá biểu, để người đăng nhập sau không thấy.
auth.onAuthStateChanged(u => {
  if (u) return;
  datTkbToken('');
  Object.assign(duyet, trangThaiDau());
});

// ---------- Giao diện ----------

function ngayVn(t) { return new Date(t).toLocaleDateString('vi-VN'); }

function nutDuyet(r) {
  const nut = (tt, chu, lop) => `<button class="btn btn-sm ${lop}" type="button" data-tt="${tt}">${chu}</button>`;
  if (r.viec) return nut('duyet', r.viec === 'approveReset' ? 'Gửi mã đặt lại' : 'Gia hạn 1 năm', 'btn-primary');
  // Không tự khoá chính mình; quyền quản trị viên đổi ở "Quản trị tài khoản" trong ảnh đại diện.
  if (r.nguon === 'quanly' && (r.admin || r.id === currentUser.uid)) return '';
  const duoc = r.nguon === 'tkb' ? { cho: ['duyet', 'tuchoi'], duyet: [], tuchoi: ['duyet'] }[r.tt] : NGUON_FIREBASE[r.nguon].duoc[r.tt];
  return duoc.map(tt => (tt === 'duyet' ? nut(tt, 'Duyệt', 'btn-primary') : nut(tt, r.tt === 'duyet' ? 'Thu hồi' : 'Từ chối', ''))).join('');
}

function veDongDuyet(r, i) {
  const chiTiet = [r.ten ? r.email : '', r.phu, r.luc ? `Đăng ký ${ngayVn(r.luc)}` : ''].filter(Boolean).map(escapeHtml).join(' · ');
  return `<li class="dt-row" data-i="${i}">
    ${avatarHtml({ name: r.ten, email: r.email }, 36)}
    <div class="dt-info"><div class="dt-name">${escapeHtml(r.ten || r.email)}</div><div class="dt-meta">${chiTiet}</div></div>
    <span class="badge dt-site">${escapeHtml(TEN_NGUON[r.nguon])}${r.nhan ? `: ${r.nhan}` : ''}</span>
    <div class="dt-actions">${nutDuyet(r)}</div>
  </li>`;
}

function veThongBaoQuyen() {
  if (laQuanTriChung()) return '';
  if ((currentUser.email || '').toLowerCase() === EMAIL_QUAN_TRI_CHUNG) {
    return `<div class="dt-note"><p><b>Email quản trị chưa được xác nhận.</b> Bấm nút bên cạnh, mở thư vừa nhận, chọn liên kết trong thư, rồi quay lại bấm Tải lại. Sau đó danh sách của các trang khác sẽ hiện ra.</p><button class="btn btn-sm btn-primary" type="button" data-viec="xacnhan">Gửi thư xác nhận</button></div>`;
  }
  return `<div class="dt-note"><p>Tài khoản này chỉ duyệt được trang Quản lý dự án. Để duyệt Đề kiểm tra, Học ngoại ngữ và Bài học tương tác, hãy đăng nhập bằng ${EMAIL_QUAN_TRI_CHUNG}.</p></div>`;
}

function veKetNoiTkb() {
  if (tkbToken()) return `<div class="dt-tkb"><p><b>Thời khoá biểu</b> đã kết nối.</p><button class="btn btn-sm" type="button" data-viec="ngattkb">Ngắt kết nối</button></div>`;
  return `<form class="dt-tkb" id="dt-tkb-form">
    <p><b>Thời khoá biểu</b> chưa kết nối. Trang này có mật khẩu quản trị riêng. Nhập một lần để duyệt tại đây; đóng thẻ trình duyệt là tự ngắt.</p>
    <input type="email" name="email" aria-label="Email quản trị Thời khoá biểu" autocomplete="off" value="${EMAIL_QUAN_TRI_CHUNG}" required>
    <input type="password" name="mk" aria-label="Mật khẩu quản trị Thời khoá biểu" placeholder="Mật khẩu quản trị" autocomplete="off" required>
    <button class="btn btn-sm btn-primary" type="submit">Kết nối</button>
  </form>`;
}

function veDuyet() {
  if (activeGroup !== 'duyet' || !isCurrentUserAdmin() || document.getElementById('search-box').value.trim()) return;
  const main = document.getElementById('main');
  // Đang gõ mật khẩu Thời khoá biểu thì giữ lại chữ đã gõ khi vẽ lại.
  const mkCu = main.querySelector('#dt-tkb-form [name=mk]')?.value || '';
  const theoTrang = r => !duyet.nguon || r.nguon === duyet.nguon;
  const dem = tt => duyet.dong.filter(r => r.tt === tt && theoTrang(r)).length;
  const ds = duyet.dong.map((r, i) => [r, i]).filter(([r]) => r.tt === duyet.tab && theoTrang(r)).sort((a, b) => b[0].luc - a[0].luc);
  const tab = [['cho', 'Chờ duyệt'], ['duyet', 'Đã duyệt'], ['tuchoi', 'Đã từ chối']];
  const rong = { cho: 'Không có tài khoản nào đang chờ duyệt.', duyet: 'Chưa có tài khoản nào được duyệt.', tuchoi: 'Chưa từ chối tài khoản nào.' };

  main.innerHTML = `
    <div class="dt-head">
      <div><h2 class="group-title">Duyệt tài khoản</h2>
      <p class="group-sub">Tài khoản đăng ký ở các trang của Tri Thức Lab.${duyet.luc ? ` Cập nhật lúc ${duyet.luc.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}.` : ''}</p></div>
      <button class="btn" type="button" data-viec="tailai"${duyet.dangTai ? ' disabled' : ''}>${duyet.dangTai ? 'Đang tải…' : 'Tải lại'}</button>
    </div>
    ${veThongBaoQuyen()}
    <div class="dt-filter">
      <div class="dt-tabs">${tab.map(([k, t]) => `<button type="button" data-tab="${k}" aria-pressed="${k === duyet.tab}">${t} <b>${dem(k)}</b></button>`).join('')}</div>
      <select id="dt-nguon" aria-label="Lọc theo trang"><option value="">Tất cả các trang</option>${Object.entries(TEN_NGUON).map(([k, t]) => `<option value="${k}"${k === duyet.nguon ? ' selected' : ''}>${t}</option>`).join('')}</select>
    </div>
    ${Object.entries(duyet.loi).map(([k, t]) => `<p class="dt-error" role="alert"><b>${TEN_NGUON[k]}:</b> ${escapeHtml(t)}</p>`).join('')}
    ${ds.length ? `<ul class="dt-list">${ds.map(([r, i]) => veDongDuyet(r, i)).join('')}</ul>` : `<p class="dt-empty">${duyet.daTai ? rong[duyet.tab] : 'Đang tải danh sách…'}</p>`}
    ${veKetNoiTkb()}
    <div class="dt-other"><h3>Các trang chưa duyệt được tại đây</h3><dl>${TRANG_NGOAI.map(([t, g]) => `<dt>${t}</dt><dd>${g}</dd>`).join('')}</dl></div>`;
  const oMk = main.querySelector('#dt-tkb-form [name=mk]');
  if (oMk) oMk.value = mkCu;
}

// ---------- Thao tác ----------

async function doiTrangThai(r, tt) {
  if (r.nguon === 'tkb') {
    await goiTkb(r.viec || (tt === 'duyet' ? 'approveUser' : 'rejectUser'), { email: r.email });
  } else {
    const n = NGUON_FIREBASE[r.nguon];
    await db.collection(n.bang).doc(r.id).update(n.ghi(tt));
  }
}

async function bamDuyet(nut) {
  const r = duyet.dong[+nut.closest('[data-i]').dataset.i];
  const tt = nut.dataset.tt;
  const ai = r.ten || r.email;
  if (tt === 'tuchoi' && !confirm(`${r.tt === 'duyet' ? 'Thu hồi quyền của' : 'Từ chối'} ${ai} ở trang ${TEN_NGUON[r.nguon]}?`)) return;
  nut.closest('.dt-actions').querySelectorAll('button').forEach(b => { b.disabled = true; });
  try {
    await doiTrangThai(r, tt);
    showToast('✅', r.viec ? `Đã xử lý yêu cầu của ${ai}` : `${tt === 'duyet' ? 'Đã duyệt' : r.tt === 'duyet' ? 'Đã thu hồi quyền của' : 'Đã từ chối'} ${ai}`, 'info');
  } catch (e) {
    showToast('⚠️', `Chưa thực hiện được với ${ai}: ${r.nguon === 'tkb' ? e.message : e.code === 'permission-denied' ? 'tài khoản này không có quyền.' : 'hãy kiểm tra mạng rồi thử lại.'}`, 'warn');
  }
  await taiDuyet();
}

document.getElementById('main').addEventListener('click', async e => {
  if (activeGroup !== 'duyet') return;
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.tab) { duyet.tab = b.dataset.tab; veDuyet(); return; }
  if (b.dataset.tt) { bamDuyet(b); return; }
  if (b.dataset.viec === 'ngattkb') { datTkbToken(''); duyet.dong = duyet.dong.filter(r => r.nguon !== 'tkb'); delete duyet.loi.tkb; renderSidebar(); veDuyet(); return; }
  if (b.dataset.viec === 'tailai') {
    // Vừa bấm liên kết trong thư thì phải làm mới mã đăng nhập, máy chủ mới biết email đã xác nhận.
    if (!currentUser.emailVerified) { try { await currentUser.reload(); await currentUser.getIdToken(true); } catch (x) { /* mất mạng: taiDuyet sẽ báo */ } }
    taiDuyet();
    return;
  }
  if (b.dataset.viec === 'xacnhan') {
    b.disabled = true;
    try { await currentUser.sendEmailVerification(); showToast('✉️', `Đã gửi thư xác nhận tới ${currentUser.email}`, 'info'); }
    catch (x) { showToast('⚠️', translateAuthError(x), 'warn'); b.disabled = false; }
  }
});

document.getElementById('main').addEventListener('change', e => {
  if (e.target.id === 'dt-nguon') { duyet.nguon = e.target.value; veDuyet(); }
});

document.getElementById('main').addEventListener('submit', async e => {
  if (e.target.id !== 'dt-tkb-form') return;
  e.preventDefault();
  const f = e.target, nut = f.querySelector('button');
  nut.disabled = true; nut.textContent = 'Đang kết nối…';
  try {
    const d = await goiTkb('login', { email: f.email.value.trim(), password: f.mk.value });
    if (d.role !== 'admin') throw new Error('Đây là tài khoản của trường, không phải tài khoản quản trị.');
    datTkbToken(d.token);
    f.mk.value = '';
    await taiDuyet();
  } catch (x) {
    showToast('⚠️', x instanceof TypeError ? 'Chưa kết nối được. Hãy kiểm tra mạng.' : x.message, 'warn');
    nut.disabled = false; nut.textContent = 'Kết nối';
  }
});
