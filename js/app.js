/**
 * Render dashboard: sidebar theo nhóm, lưới thẻ dự án, tìm kiếm,
 * hồ sơ/avatar, và modal "Nhờ Claude hỗ trợ".
 */

let activeGroup = null;
let activeProjectForClaude = null;

function formatDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

function toggleTheme() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  document.documentElement.setAttribute('data-theme', isDark ? 'light' : 'dark');
  document.getElementById('theme-toggle').textContent = isDark ? '🌙' : '☀️';
  try { localStorage.setItem('qld_theme', isDark ? 'light' : 'dark'); } catch (e) {}
}
(function initTheme() {
  try {
    if (localStorage.getItem('qld_theme') === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  } catch (e) {}
})();

function toggleProfileMenu(forceClose) {
  const menu = document.getElementById('profile-menu');
  if (forceClose) { menu.classList.add('hidden'); return; }
  menu.classList.toggle('hidden');
}
document.addEventListener('click', (e) => {
  const wrap = document.querySelector('.profile-menu-wrap');
  if (wrap && !wrap.contains(e.target)) toggleProfileMenu(true);
});

function initAppUI() {
  renderProfileUI();
  document.getElementById('admin-panel-link').classList.toggle('hidden', !isCurrentUserAdmin());
  renderSidebar();
  const fromHash = (location.hash || '').replace('#', '');
  const groups = sidebarGroups();
  activeGroup = groups.find(g => g.id === fromHash) ? fromHash : 'tatca';
  renderSidebar();
  renderMain();
  taiDuyet();
}

function renderProfileUI() {
  document.getElementById('profile-avatar-btn').innerHTML = avatarHtml(currentProfile, 36);
  document.getElementById('profile-menu-avatar').innerHTML = avatarHtml(currentProfile, 40);
  document.getElementById('profile-menu-name').textContent = currentProfile.name || currentProfile.email;
  document.getElementById('profile-menu-email').textContent = currentProfile.email;
}

// Hộp thoại Cài đặt tài khoản (js/tai-khoan.js): tên và ảnh lưu ở hồ sơ quanly_users, mật khẩu ở Firebase Authentication.
function moCaiDat() {
  toggleProfileMenu(true);
  const luu = async (doi) => {
    await db.collection(USERS_COLLECTION).doc(currentUser.uid).update(doi);
    Object.assign(currentProfile, doi);
    renderProfileUI();
  };
  TaiKhoan.mo({
    ten: currentProfile.name, email: currentProfile.email, anh: currentProfile.photoURL, ghiChu: TaiKhoan.DUNG_CHUNG,
    doiTen: (name) => luu({ name }),
    doiAnh: (anh) => luu({ photoURL: anh || null }),
    doiMatKhau: async (cu, moi) => {
      await currentUser.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(currentUser.email, cu));
      await currentUser.updatePassword(moi);
    },
  });
}

async function handleAvatarUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  resizeImageFile(file, 160, async (dataUrl) => {
    try {
      await db.collection(USERS_COLLECTION).doc(currentUser.uid).update({ photoURL: dataUrl });
      currentProfile.photoURL = dataUrl;
      renderProfileUI();
      showToast('✅', 'Đã cập nhật ảnh đại diện', 'info');
    } catch (e) {
      showToast('⚠️', 'Không lưu được ảnh — thử ảnh nhỏ hơn', 'warn');
    }
  });
  event.target.value = '';
}

// ---------- Sidebar & nhóm ----------

function sidebarGroups() {
  return [
    ...(isCurrentUserAdmin() ? [{ id: 'duyet', label: 'Duyệt tài khoản', icon: '👤' }] : []),
    { id: 'tatca', label: 'Tất cả dự án', icon: '🧩' },
    ...PROJECT_GROUPS,
    { id: 'appscript', label: 'Kho Apps Script', icon: '📜' },
    { id: 'duancu', label: 'Dự án cũ, chưa xác định', icon: '📦' },
    { id: 'chuarasoat', label: 'Chưa rà soát', icon: '🗂️' },
    { id: 'canxoa', label: 'Cần xoá', icon: '🗑️' },
  ];
}

function reposCanXoa() {
  return UNREVIEWED_REPOS.filter(r => (r.hint || '').toLowerCase().includes('chờ xoá'));
}

function countForGroup(gid) {
  if (gid === 'duyet') return demChoDuyet();
  if (gid === 'tatca') return PROJECTS.length;
  if (gid === 'appscript') return APPSCRIPT_PROJECTS.filter(a => !a.cu).length;
  if (gid === 'duancu') return APPSCRIPT_PROJECTS.filter(a => a.cu).length;
  if (gid === 'chuarasoat') return UNREVIEWED_REPOS.length;
  if (gid === 'canxoa') return reposCanXoa().length;
  return PROJECTS.filter(p => p.group === gid).length;
}

function renderSidebar() {
  const sb = document.getElementById('sidebar');
  sb.innerHTML = sidebarGroups().map(g => `
    <button class="sb-item ${g.id === activeGroup ? 'active' : ''}${g.id === 'duyet' && demChoDuyet() ? ' co-cho' : ''}" onclick="selectGroup('${g.id}')">
      <span class="sb-icon">${g.icon}</span>
      <span class="sb-label-text">${g.label}</span>
      <span class="sb-count">${countForGroup(g.id)}</span>
    </button>`).join('');
}

function selectGroup(id) {
  activeGroup = id;
  location.hash = id;
  document.getElementById('search-box').value = '';
  renderSidebar();
  renderMain();
}

function onSearch(q) {
  q = q.trim().toLowerCase();
  if (!q) { renderMain(); return; }
  const matches = PROJECTS.filter(p => p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q));
  const main = document.getElementById('main');
  main.innerHTML = `
    <h2 class="group-title">🔎 Kết quả tìm kiếm cho "${escapeHtml(q)}"</h2>
    <p class="group-sub">${matches.length} dự án phù hợp</p>
    <div class="grid">${matches.map(renderProjectCard).join('') || '<p class="muted">Không tìm thấy dự án nào.</p>'}</div>`;
}

// ---------- Render khu vực chính ----------

function renderMain() {
  const main = document.getElementById('main');
  if (activeGroup === 'duyet') { veDuyet(); return; }
  if (activeGroup === 'appscript') { renderAppScript(false); return; }
  if (activeGroup === 'duancu') { renderAppScript(true); return; }
  if (activeGroup === 'chuarasoat') { renderUnreviewed(); return; }
  if (activeGroup === 'canxoa') { renderCanXoa(); return; }

  const group = PROJECT_GROUPS.find(g => g.id === activeGroup);
  const list = activeGroup === 'tatca' ? PROJECTS : PROJECTS.filter(p => p.group === activeGroup);
  const title = activeGroup === 'tatca' ? 'Tất cả dự án' : (group ? group.icon + ' ' + group.label : '');

  main.innerHTML = `
    <h2 class="group-title">${title}</h2>
    <p class="group-sub">${list.length} dự án · Nguồn: tài liệu rà soát 06/12/2026 — <a href="https://claude.ai/artifact/Je2HZynaFgrMaBUkU4yZse" target="_blank" rel="noopener">xem chi tiết đầy đủ ↗</a></p>
    <div class="grid">${list.map(renderProjectCard).join('') || '<p class="muted">Chưa có dự án trong nhóm này.</p>'}</div>`;
}

function renderProjectCard(p) {
  const st = STATUS[p.status] || STATUS.unconfirmed;
  const links = [];
  if (p.deployUrl) links.push(`<a class="btn btn-sm btn-primary" href="${p.deployUrl}" target="_blank" rel="noopener">Mở ứng dụng ↗</a>`);
  if (p.repoUrl) links.push(`<a class="btn btn-sm" href="${p.repoUrl}" target="_blank" rel="noopener">Mã nguồn ↗</a>`);
  (p.extraLinks || []).forEach(l => links.push(`<a class="btn btn-sm" href="${l.url}" target="_blank" rel="noopener">${escapeHtml(l.label)} ↗</a>`));
  links.push(`<button class="btn btn-sm" onclick="openClaudeModal('${p.id}')">🤝 Nhờ Claude</button>`);

  return `<div class="p-card">
    <div class="p-card-top">
      <div class="p-mark">${escapeHtml(p.mark)}</div>
      <span class="badge ${st.class}">${st.label}</span>
    </div>
    <h3>${escapeHtml(p.name)}</h3>
    <p class="p-desc">${escapeHtml(p.desc)}</p>
    ${p.note ? `<p class="p-note">${escapeHtml(p.note)}</p>` : ''}
    <p class="p-updated">Cập nhật ${formatDate(p.updated)}</p>
    <div class="p-actions">${links.join('')}</div>
  </div>`;
}

function renderAppScript(cu) {
  const ds = APPSCRIPT_PROJECTS.filter(a => !!a.cu === cu);
  const rows = ds.map(a => {
    const tt = APPSCRIPT_TRANG_THAI[a.trangThai];
    const the = PROJECTS.find(p => p.id === a.duAn);
    const links = [];
    if (a.webApp) links.push(`<a href="https://script.google.com/macros/s/${a.webApp}/exec" target="_blank" rel="noopener">Mở ↗</a>`);
    if (a.scriptId) links.push(`<a href="https://script.google.com/home/projects/${a.scriptId}/edit" target="_blank" rel="noopener">Mã nguồn ↗</a>`);
    return `<tr>
      <td><strong>${escapeHtml(a.ten)}</strong>${the ? `<div class="unreviewed-hint">Thẻ: ${escapeHtml(the.name)}</div>` : ''}</td>
      <td><span class="badge ${tt.class}">${tt.label}</span></td>
      <td>${formatDate(a.capNhat)}</td>
      <td class="unreviewed-hint">${escapeHtml(a.ghiChu || '')}</td>
      <td>${links.join('<br>')}</td>
    </tr>`;
  }).join('');

  document.getElementById('main').innerHTML = `
    ${cu
      ? `<h2 class="group-title">📦 Dự án cũ, chưa xác định</h2>
    <p class="group-sub">${ds.length} ứng dụng thời khoá biểu cũ, giữ lại chờ Thầy Cô quyết định.</p>`
      : `<h2 class="group-title">📜 Kho Apps Script</h2>
    <p class="group-sub">${ds.length} dự án Apps Script, thống kê ngày 28/12/2026. Script gắn trong Sheets, Docs, Forms có thể còn sót vì Google không liệt kê. Liên kết mã nguồn chỉ mở được bằng tài khoản có quyền.</p>`}
    <div class="bang-cuon"><table class="unreviewed-table">
      <thead><tr><th>Dự án</th><th>Tình trạng</th><th>Cập nhật</th><th>Ghi chú</th><th>Liên kết</th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>`;
}

function renderUnreviewed() {
  const main = document.getElementById('main');
  const rows = UNREVIEWED_REPOS
    .slice()
    .sort((a, b) => b.updated.localeCompare(a.updated))
    .map(r => `<tr>
      <td><a href="${r.url}" target="_blank" rel="noopener">${escapeHtml(r.name)}</a>${r.archived ? ' <span class="badge st-archived">lưu trữ</span>' : ''}</td>
      <td>${formatDate(r.updated)}</td>
      <td class="unreviewed-hint">${escapeHtml(r.hint || 'Chưa rõ — chưa có trong tài liệu rà soát chính')}</td>
    </tr>`).join('');

  main.innerHTML = `
    <h2 class="group-title">🗂️ Repo chưa rà soát</h2>
    <p class="group-sub">${UNREVIEWED_REPOS.length} repo trên GitHub của Thầy chưa được xác nhận trong tài liệu rà soát chính — có thể là bản cũ, bản thử nghiệm, hoặc dự án Thầy muốn bổ sung chính thức. Nhắn cho em để phân loại lại vào các nhóm bên trái.</p>
    <table class="unreviewed-table">
      <thead><tr><th>Repo</th><th>Cập nhật gần nhất</th><th>Ghi chú</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>`;
}

function renderCanXoa() {
  const main = document.getElementById('main');
  const items = reposCanXoa().slice().sort((a, b) => b.updated.localeCompare(a.updated));
  const rows = items.map(r => {
    const settingsUrl = r.url.replace(/\/?$/, '') + '/settings';
    return `<tr>
      <td><a href="${r.url}" target="_blank" rel="noopener">${escapeHtml(r.name)}</a></td>
      <td>${formatDate(r.updated)}</td>
      <td class="unreviewed-hint">${escapeHtml(r.hint || '')}</td>
      <td><a class="btn btn-sm btn-danger" href="${settingsUrl}" target="_blank" rel="noopener">Mở Settings để xoá ↗</a></td>
    </tr>`;
  }).join('');

  main.innerHTML = `
    <h2 class="group-title">🗑️ Repo cần xoá</h2>
    <p class="group-sub">${items.length} repo đã được Thầy xác nhận loại bỏ (ngoài phạm vi theo dõi hoặc đã có bản chính thức thay thế). Em không có quyền xoá repo trực tiếp trên GitHub, nên Thầy mở từng repo, vào Settings → cuộn xuống mục "Danger Zone" ở cuối trang → chọn "Delete this repository" để xoá dần.</p>
    <table class="unreviewed-table">
      <thead><tr><th>Repo</th><th>Cập nhật gần nhất</th><th>Lý do</th><th></th></tr></thead>
      <tbody>${rows || '<tr><td colspan="4" class="muted">Không có repo nào đang chờ xoá.</td></tr>'}</tbody>
    </table>`;
}

// ---------- Modal: Nhờ Claude hỗ trợ ----------

function buildClaudeContext(p, request) {
  const lines = [
    '[Ngữ cảnh dự án — gửi từ Dashboard Quản Lý Dự Án · Tri Thức Lab]',
    `Dự án: ${p.name}`,
    p.repoUrl ? `Repo GitHub: ${p.repoUrl}` : null,
    p.deployUrl ? `Link triển khai: ${p.deployUrl}` : null,
    `Mô tả: ${p.desc}`,
    `Tình trạng hiện tại: ${(STATUS[p.status] || {}).label || ''}${p.note ? ' — ' + p.note : ''}`,
    '',
    'Yêu cầu của Thầy/Cô:',
    request || '(Thầy/Cô điền yêu cầu cụ thể ở đây trước khi dán)',
  ].filter(Boolean);
  return lines.join('\n');
}

function openClaudeModal(projectId) {
  activeProjectForClaude = PROJECTS.find(p => p.id === projectId);
  if (!activeProjectForClaude) return;
  document.getElementById('claude-request-input').value = '';
  updateClaudeContext();
  document.getElementById('claude-modal-overlay').classList.remove('hidden');
}
function closeClaudeModal() { document.getElementById('claude-modal-overlay').classList.add('hidden'); }
function updateClaudeContext() {
  if (!activeProjectForClaude) return;
  const req = document.getElementById('claude-request-input').value.trim();
  document.getElementById('claude-context-text').value = buildClaudeContext(activeProjectForClaude, req);
}
async function copyClaudeContext() {
  const text = document.getElementById('claude-context-text').value;
  try {
    await navigator.clipboard.writeText(text);
    showToast('📋', 'Đã sao chép — dán vào khung chat Claude Code', 'info');
  } catch (e) {
    showToast('⚠️', 'Không sao chép được — hãy chọn và copy thủ công', 'warn');
  }
}

document.getElementById('claude-modal-overlay').addEventListener('click', function (e) { if (e.target === this) closeClaudeModal(); });
document.getElementById('admin-modal-overlay').addEventListener('click', function (e) { if (e.target === this) closeAdminPanel(); });

window.addEventListener('hashchange', () => {
  const k = (location.hash || '').replace('#', '');
  if (sidebarGroups().find(g => g.id === k) && k !== activeGroup) { activeGroup = k; renderSidebar(); renderMain(); }
});
