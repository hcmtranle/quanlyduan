/**
 * Avatar chuyên nghiệp kiểu Google / Facebook / Claude:
 * có ảnh thật thì hiện ảnh; không có thì hiện vòng tròn màu với chữ cái đầu tên.
 */

// Bảng màu dịu, cùng tông với thương hiệu Tri Thức Lab — không dùng màu chói/ngẫu nhiên xấu.
const AVATAR_PALETTE = [
  '#2f6354', '#1d6fa5', '#9a5b1f', '#7c3aed', '#be123c', '#0f766e', '#4338ca', '#b45309',
];

const ANH_HOP_LE = /^(data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+|https:\/\/[^\s"'<>]+)$/;

function getInitials(name, email) {
  const src = (name || '').trim() || (email || '').split('@')[0];
  if (!src) return '?';
  const parts = src.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function colorFromString(str) {
  let hash = 0;
  const s = str || 'x';
  for (let i = 0; i < s.length; i++) { hash = (hash * 31 + s.charCodeAt(i)) >>> 0; }
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length];
}

/**
 * Trả về HTML của avatar.
 * profile: { name, email, photoURL }
 * sizePx: kích thước (px); fontScale: tỉ lệ cỡ chữ so với size (mặc định .38)
 */
function avatarHtml(profile, sizePx, fontScale) {
  const size = sizePx || 36;
  const fs = Math.round(size * (fontScale || 0.38));
  // Ảnh do người đăng ký tự gửi lên: chỉ nhận đúng dạng ảnh, không cho chèn mã vào trang quản trị.
  if (profile && ANH_HOP_LE.test(profile.photoURL || '')) {
    return `<div class="avatar-bubble" style="width:${size}px;height:${size}px"><img src="${profile.photoURL}" alt=""></div>`;
  }
  const initials = getInitials(profile && profile.name, profile && profile.email);
  const bg = colorFromString((profile && (profile.email || profile.name)) || 'x');
  return `<div class="avatar-bubble" style="width:${size}px;height:${size}px;font-size:${fs}px;background:${bg}">${escapeHtml(initials)}</div>`;
}

function resizeImageFile(file, maxSize, callback) {
  const reader = new FileReader();
  reader.onload = function (e) {
    const img = new Image();
    img.onload = function () {
      let { width, height } = img;
      if (width > height && width > maxSize) { height = Math.round(height * maxSize / width); width = maxSize; }
      else if (height > maxSize) { width = Math.round(width * maxSize / height); height = maxSize; }
      const canvas = document.createElement('canvas');
      canvas.width = width; canvas.height = height;
      canvas.getContext('2d').drawImage(img, 0, 0, width, height);
      callback(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}
