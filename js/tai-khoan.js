/* Hộp thoại "Cài đặt tài khoản" dùng chung của Tri Thức Lab: ảnh đại diện, tên hiển thị, đổi mật khẩu.
   Tệp gốc nằm ở repo trithuclab-home, được chép sang quanlyduan, hoc-ai, tkb-multi; sửa thì chép lại cho đồng bộ.
   Trang nào cũng tự nối phần lưu của mình:
     TaiKhoan.mo({ ten, email, anh, doiTen(ten), doiAnh(anh), doiMatKhau(cu, moi), toiThieu, anhToiDa, ghiChu })
   Thiếu hàm nào thì mục đó không hiện. Các hàm trả về Promise; báo lỗi bằng cách ném Error. */
(function () {
  const LOI = {
    'auth/invalid-credential': 'Mật khẩu hiện tại chưa đúng.', 'auth/wrong-password': 'Mật khẩu hiện tại chưa đúng.',
    'auth/weak-password': 'Mật khẩu mới chưa đủ mạnh, hãy dùng ít nhất 12 ký tự.',
    'auth/password-does-not-meet-requirements': 'Mật khẩu mới chưa đủ mạnh, hãy dùng ít nhất 12 ký tự.',
    'auth/too-many-requests': 'Thử quá nhiều lần, hãy đợi ít phút rồi thử lại.',
    'auth/network-request-failed': 'Lỗi kết nối mạng, hãy kiểm tra Internet rồi thử lại.',
    'auth/user-token-expired': 'Phiên đăng nhập đã hết hạn. Hãy đăng xuất rồi đăng nhập lại.',
    'auth/requires-recent-login': 'Phiên đăng nhập đã lâu. Hãy đăng xuất, đăng nhập lại rồi thử tiếp.',
    'auth/user-disabled': 'Tài khoản đã bị khoá.',
  };
  const noiLoi = e => LOI[e && e.code] || (e && !e.code && e.message) || 'Chưa lưu được. Hãy thử lại sau ít phút.';

  const KIEU = `
.tkh{border:0;padding:0;margin:auto;width:min(460px,calc(100vw - 24px));max-width:none;max-height:calc(100dvh - 24px);overflow:auto;border-radius:32px;background:#fff;color:#2a2356;box-shadow:0 24px 70px #2a235655;font:400 16px/1.5 'Be Vietnam Pro',system-ui,'Segoe UI',sans-serif;text-align:left;color-scheme:light}
.tkh::backdrop{background:#2a235680}
.tkh *{box-sizing:border-box}
.tkh [hidden]{display:none!important}
.tkh .tkh-dau{display:flex;align-items:center;gap:16px;padding:26px 28px 20px;background:linear-gradient(125deg,#fff3e2,#fde8ee 40%,#ece8fd)}
.tkh .tkh-dau>div{min-width:0;flex:1;overflow-wrap:anywhere}
.tkh h2{font:700 23px/1.25 'Baloo 2','Be Vietnam Pro',sans-serif;color:#2a2356;margin:0}
.tkh small{display:block;font-size:14px;color:#5b5675}
.tkh .tkh-anh{width:76px;height:76px;flex:none;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#7a5cf0,#4a2fb5) center/cover;color:#fff;font:700 30px/1 'Be Vietnam Pro',system-ui,sans-serif;box-shadow:0 0 0 3px #fff,0 0 0 6px #dcd5fb}
.tkh .tkh-dong{align-self:flex-start;width:40px;height:40px;flex:none;margin:-8px -10px 0 0;padding:0;border:0;border-radius:50%;background:none;color:#2a2356;font:400 26px/1 system-ui,sans-serif;cursor:pointer}
.tkh .tkh-dong:hover{background:#ffffffb0}
.tkh form,.tkh .tkh-muc{padding:20px 28px 0;margin:0}
.tkh form[data-mk]{padding-bottom:28px}
.tkh .tkh-ten{display:flex;gap:10px;align-items:center;margin:6px 0 0}
.tkh .tkh-ten input{flex:1;min-width:0;margin:0!important}
.tkh .tkh-ten button{flex:none}
.tkh h3{font:700 19px/1.3 'Baloo 2','Be Vietnam Pro',sans-serif;color:#2a2356;margin:0 0 2px}
.tkh label{display:block;margin:12px 0 0;font:700 17px/1.4 'Baloo 2','Be Vietnam Pro',sans-serif;color:#2a2356}
.tkh input:not([type=checkbox]):not([type=file]){display:block;width:100%;min-height:50px;margin:4px 0 0;padding:9px 16px;border:2px solid #dcd5fb;border-radius:18px;background:#fff;color:#2a2356;font:600 16px/1.4 'Baloo 2','Be Vietnam Pro',sans-serif}
.tkh input:focus{outline:0;border-color:#7a5cf0;box-shadow:0 0 0 3px #7a5cf02e}
.tkh label.tkh-hien{display:flex;gap:10px;align-items:center;font-weight:600;font-size:15px}
.tkh .tkh-hien input{width:20px;height:20px;margin:0;accent-color:#257a6c}
.tkh .tkh-hang{display:flex;flex-wrap:wrap;gap:12px;margin:12px 0 0}
.tkh button.tkh-nut{display:inline-block;width:auto;min-height:44px;margin:0;padding:8px 20px;border:0;border-radius:99px;background:#ede9fc;color:#2a2356;box-shadow:0 4px 0 #d6cffa;font:700 16px/1.3 'Baloo 2','Be Vietnam Pro',sans-serif;cursor:pointer}
.tkh button.tkh-nut.chinh{background:linear-gradient(#2f8f80,#257a6c);color:#fff;box-shadow:0 4px 0 #17574c}
.tkh button.tkh-nut.lon{display:block;width:100%;min-height:54px;margin:18px 0 0;font-size:18px;background:linear-gradient(#d9487f,#c23068);color:#fff;box-shadow:0 6px 0 #8f1d49}
.tkh button.tkh-nut:active{transform:translateY(3px)}
.tkh button:disabled{opacity:.6;cursor:default}
.tkh button:focus-visible{outline:3px solid #7a5cf0;outline-offset:2px}
.tkh .tkh-bao{margin:12px 0 0;font:600 15px/1.45 'Baloo 2','Be Vietnam Pro',sans-serif;color:#b3263a}
.tkh .tkh-bao.ok{color:#1f6f43}
.tkh .tkh-bao:empty{display:none}
.tkh .tkh-nho{margin:2px 0 0;font-size:14.5px;color:#5b5675}
@media(min-width:820px){.tkh.rong{width:830px}.tkh.rong .tkh-than{display:grid;grid-template-columns:356px 1fr;align-items:start}.tkh.rong .tkh-than>div{padding-bottom:28px}.tkh.rong .tkh-than>div+div{border-left:2px solid #ede9fc}}
@media(max-width:480px){.tkh{border-radius:26px}.tkh .tkh-dau{padding:22px 20px 16px;gap:14px}.tkh .tkh-anh{width:64px;height:64px;font-size:25px}.tkh form,.tkh .tkh-muc{padding:18px 20px 0}.tkh form[data-mk]{padding-bottom:24px}}
@media print{.tkh{display:none}}`;

  const chuDau = (ten, email) => ((String(ten || email || '?').trim().split(/\s+/).pop() || '?')[0] || '?').toUpperCase();
  const laAnh = a => /^(https:\/\/|data:image\/(png|jpeg|webp);base64,)/.test(String(a || ''));

  // Vẽ ảnh đại diện vào một phần tử: có ảnh thì dùng ảnh, chưa có thì dùng chữ cái đầu của tên trên nền màu sẵn có.
  function veAnh(el, ten, email, anh) {
    if (laAnh(anh)) { el.textContent = ''; el.style.background = `#fff center/cover no-repeat url("${String(anh).replace(/["\\\n]/g, encodeURIComponent)}")`; }
    else { el.style.background = ''; el.textContent = chuDau(ten, email); }
  }

  // Cắt vuông giữa ảnh rồi giảm dần cỡ và chất lượng cho đến khi vừa giới hạn lưu của từng trang.
  async function thuNho(tep, toiDa) {
    if (!/^image\//.test(tep.type)) throw new Error('Tệp này không phải ảnh.');
    const url = URL.createObjectURL(tep);
    try {
      const anh = new Image();
      await new Promise((xong, hong) => { anh.onload = xong; anh.onerror = () => hong(new Error('Không đọc được ảnh này. Hãy chọn ảnh JPG hoặc PNG.')); anh.src = url; });
      const canh = Math.min(anh.naturalWidth, anh.naturalHeight), o = document.createElement('canvas'), ve = o.getContext('2d');
      for (const co of [192, 160, 128, 112, 96, 88, 80, 72, 64, 56, 48]) {
        o.width = o.height = co;
        ve.fillStyle = '#fff'; ve.fillRect(0, 0, co, co);
        ve.imageSmoothingQuality = 'high';
        ve.drawImage(anh, (anh.naturalWidth - canh) / 2, (anh.naturalHeight - canh) / 2, canh, canh, 0, 0, co, co);
        for (const muc of [0.85, 0.7, 0.55, 0.45]) for (const kieu of ['image/webp', 'image/jpeg']) {
          const kq = o.toDataURL(kieu, muc); // trình duyệt không hỗ trợ webp sẽ trả về png
          if (kq.startsWith('data:' + kieu) && kq.length <= toiDa) return kq;
        }
      }
      throw new Error('Ảnh này quá nhiều chi tiết. Hãy chọn ảnh khác.');
    } finally { URL.revokeObjectURL(url); }
  }

  function mo(t) {
    if (!document.getElementById('tkh-kieu')) {
      const s = document.createElement('style'); s.id = 'tkh-kieu'; s.textContent = KIEU; document.head.append(s);
    }
    document.querySelector('dialog.tkh')?.remove();
    const toiThieu = t.toiThieu || 12;
    let ten = t.ten || '', anh = t.anh || '';
    const h = document.createElement('dialog');
    h.className = 'tkh no-print'; h.setAttribute('aria-labelledby', 'tkh-ten');
    h.innerHTML = `<div class="tkh-dau"><span class="tkh-anh" aria-hidden="true"></span><div><h2 id="tkh-ten"></h2><small></small></div><button type="button" class="tkh-dong" aria-label="Đóng">×</button></div><div class="tkh-than"><div>
${t.doiAnh ? `<div class="tkh-muc" data-anh><h3>Ảnh đại diện</h3><div class="tkh-hang"><button type="button" class="tkh-nut chinh" data-tai>Tải ảnh lên</button><button type="button" class="tkh-nut" data-bo>Dùng chữ cái đầu</button></div><input type="file" accept="image/*" hidden><p class="tkh-bao" role="status"></p></div>` : ''}
${t.doiTen ? `<form data-ten><h3>Tên hiển thị</h3><div class="tkh-ten"><input name="ten" autocomplete="name" maxlength="60" aria-label="Tên hiển thị"><button class="tkh-nut chinh">Lưu</button></div><p class="tkh-bao" role="status"></p></form>` : ''}</div><div>
${t.doiMatKhau ? `<form data-mk novalidate><h3>Đổi mật khẩu</h3><p class="tkh-nho" data-ghi-chu></p><input name="email" type="email" autocomplete="username" hidden>
<label>Mật khẩu hiện tại<input name="cu" type="password" autocomplete="current-password"></label>
<label>Mật khẩu mới<input name="moi" type="password" autocomplete="new-password" placeholder="Ít nhất ${toiThieu} ký tự"></label>
<label>Nhập lại mật khẩu mới<input name="lai" type="password" autocomplete="new-password"></label>
<label class="tkh-hien"><input type="checkbox">Hiện mật khẩu</label>
<p class="tkh-bao" role="status"></p><button class="tkh-nut lon">Đổi mật khẩu 🔒</button></form>` : ''}</div></div>`;
    h.classList.toggle('rong', !!((t.doiAnh || t.doiTen) && t.doiMatKhau));
    const $ = q => h.querySelector(q);
    const ve = () => { $('#tkh-ten').textContent = ten || t.email; $('.tkh-dau small').textContent = t.email || ''; veAnh($('.tkh-anh'), ten, t.email, anh); if ($('[data-bo]')) $('[data-bo]').hidden = !anh; };
    // Khoá nút trong lúc lưu và luôn báo kết quả ngay dưới mục đang sửa.
    const lam = async (muc, viec, xong) => {
      const bao = muc.querySelector('.tkh-bao'), nut = muc.querySelectorAll('button');
      bao.className = 'tkh-bao'; bao.textContent = ''; nut.forEach(n => { n.disabled = true; });
      try { await viec(); bao.classList.add('ok'); bao.textContent = xong; ve(); }
      catch (e) { bao.textContent = noiLoi(e); }
      finally { nut.forEach(n => { n.disabled = false; }); }
    };
    if (t.doiAnh) {
      const muc = $('[data-anh]'), tep = muc.querySelector('input');
      $('[data-tai]').onclick = () => tep.click();
      tep.onchange = () => { const f = tep.files[0]; tep.value = ''; if (f) lam(muc, async () => { const m = await thuNho(f, t.anhToiDa || 40000); await t.doiAnh(m); anh = m; }, 'Đã đổi ảnh đại diện.'); };
      $('[data-bo]').onclick = () => lam(muc, async () => { await t.doiAnh(''); anh = ''; }, 'Đã dùng chữ cái đầu của tên.');
    }
    if (t.doiTen) {
      const f = $('[data-ten]'); f.ten.value = ten;
      f.onsubmit = e => { e.preventDefault(); const m = f.ten.value.trim(); lam(f, async () => { if (!m) throw new Error('Hãy nhập tên hiển thị.'); await t.doiTen(m); ten = m; }, 'Đã lưu tên hiển thị.'); };
    }
    if (t.doiMatKhau) {
      const f = $('[data-mk]'); f.email.value = t.email || '';
      const g = $('[data-ghi-chu]'); g.textContent = t.ghiChu || ''; g.hidden = !t.ghiChu;
      f.querySelector('[type=checkbox]').onchange = e => { for (const n of ['cu', 'moi', 'lai']) f[n].type = e.target.checked ? 'text' : 'password'; };
      f.onsubmit = e => {
        e.preventDefault();
        const cu = f.cu.value, moi = f.moi.value;
        lam(f, async () => {
          if (!cu) throw new Error('Hãy nhập mật khẩu hiện tại.');
          if (moi.length < toiThieu) throw new Error(`Mật khẩu mới cần ít nhất ${toiThieu} ký tự.`);
          if (moi !== f.lai.value) throw new Error('Hai lần nhập mật khẩu mới chưa giống nhau.');
          if (moi === cu) throw new Error('Mật khẩu mới phải khác mật khẩu hiện tại.');
          await t.doiMatKhau(cu, moi);
          for (const n of ['cu', 'moi', 'lai']) f[n].value = '';
        }, 'Đã đổi mật khẩu. Lần sau Thầy Cô đăng nhập bằng mật khẩu mới.');
      };
    }
    $('.tkh-dong').onclick = () => h.close();
    h.addEventListener('click', e => { if (e.target === h) h.close(); });
    h.addEventListener('close', () => h.remove());
    document.body.append(h); ve(); h.showModal();
  }

  // Ghi chú cho các trang cùng dùng tài khoản Tri Thức Lab.
  const DUNG_CHUNG = 'Mật khẩu này dùng chung cho Đề kiểm tra, Học ngoại ngữ, Bài học tương tác, Học AI và Quản lý dự án. Đổi xong, các máy khác cần đăng nhập lại.';
  window.TaiKhoan = { mo, veAnh, laAnh, chuDau, DUNG_CHUNG, ANH_FIREBASE: 2000 };
})();
