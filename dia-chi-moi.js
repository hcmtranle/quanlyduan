// Báo cho người dùng biết trang đã có địa chỉ mới.
// - Đang ở tên miền cũ: hiện thông báo kèm nút mở đúng trang này ở địa chỉ mới.
// - Được chuyển từ tên miền cũ sang (đường dẫn có ?tu=net): nhắc lưu lại địa chỉ mới.
(function () {
  var TEN_CU = 'trithuclab.net', TEN_MOI = 'trithuclab.com', KHOA = 'da_biet_dia_chi_moi';
  var may = location.hostname, oTenCu = may === TEN_CU || may.endsWith('.' + TEN_CU);
  var thamSo = new URLSearchParams(location.search), tuTenCu = thamSo.get('tu') === 'net';
  if (window.top !== window.self || (!oTenCu && !tuTenCu)) return;

  if (!oTenCu) {
    thamSo.delete('tu');
    var con = thamSo.toString();
    history.replaceState(history.state, '', location.pathname + (con ? '?' + con : '') + location.hash);
  }
  try { if (localStorage.getItem(KHOA)) return; } catch (e) { /* trình duyệt chặn lưu: vẫn hiện */ }

  var mayMoi = may === TEN_CU ? 'www.' + TEN_MOI : may.replace(TEN_CU, TEN_MOI);
  function diaChiMoi() { return 'https://' + mayMoi + location.pathname + location.search + location.hash; }

  function hien() {
    var kieu = document.createElement('style');
    kieu.textContent = '#dia-chi-moi{position:fixed;left:16px;right:16px;bottom:16px;z-index:2147483000;max-width:560px;margin:0 auto;box-sizing:border-box;padding:16px 18px;border-radius:16px;background:#10213a;color:#fff;font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:0 12px 32px #10213a55}' +
      '#dia-chi-moi p{margin:0 0 12px;color:#fff}#dia-chi-moi a,#dia-chi-moi button{display:inline-block;min-height:40px;box-sizing:border-box;margin:0 8px 0 0;padding:8px 16px;border:0;border-radius:10px;font-family:inherit;font-weight:600;font-size:14px;line-height:24px;text-decoration:none;cursor:pointer}' +
      '#dia-chi-moi a{background:#fff;color:#10213a}#dia-chi-moi button{background:#ffffff26;color:#fff}@media print{#dia-chi-moi{display:none}}';
    var hop = document.createElement('div');
    hop.id = 'dia-chi-moi';
    hop.setAttribute('role', 'status');
    var chu = document.createElement('p'), dam = document.createElement('strong');
    dam.textContent = mayMoi;
    chu.append(oTenCu ? 'Trang này đã có địa chỉ mới: ' : 'Trang đã chuyển sang địa chỉ mới: ', dam, '. Vui lòng lưu lại để dùng cho những lần sau.');
    hop.append(chu);
    if (oTenCu) {
      var nut = document.createElement('a');
      nut.textContent = 'Mở địa chỉ mới';
      nut.href = diaChiMoi();
      nut.addEventListener('click', function () { nut.href = diaChiMoi(); });
      hop.append(nut);
    }
    var dong = document.createElement('button');
    dong.type = 'button';
    dong.textContent = 'Đã hiểu';
    dong.addEventListener('click', function () {
      try { localStorage.setItem(KHOA, '1'); } catch (e) { /* bỏ qua */ }
      hop.remove(); kieu.remove();
    });
    hop.append(dong);
    document.head.append(kieu);
    document.body.append(hop);
  }
  if (document.body) hien(); else document.addEventListener('DOMContentLoaded', hien);
})();
