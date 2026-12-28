/**
 * Danh mục các dự án Apps Script của Thầy Tạo và Cô Hương.
 * Thống kê ngày 28/12/2026 từ Google Drive, clasp và các tệp .clasp.json.
 * Script gắn trong Sheets/Docs/Forms có thể còn sót vì Google không liệt kê.
 *
 * Repo này công khai: chỉ ghi liên kết đã rà soát,
 * không ghi liên kết web app chứa dữ liệu cá nhân.
 *
 * duAn: id của thẻ tương ứng trong PROJECTS (nếu có).
 * cu: true thì nằm ở mục "Dự án cũ, chưa xác định" thay vì Kho Apps Script.
 */
const APPSCRIPT_TRANG_THAI = {
  chay:          { label: 'Mở được',                 class: 'st-active' },
  google:        { label: 'Cần đăng nhập Google',    class: 'st-dev' },
  phuTro:        { label: 'Chạy nền / phụ trợ',      class: 'st-draft' },
  chuaTrienKhai: { label: 'Chưa triển khai web',     class: 'st-draft' },
  loi:           { label: 'Lỗi, cần xem lại',        class: 'st-unconfirmed' },
};

const APPSCRIPT_PROJECTS = [
  { ten: 'Phiếu ôn tập AI – Cô Hương', trangThai: 'chay', capNhat: '2026-12-22', duAn: 'phieu-on-tap-ai', scriptId: '1m4f9nRu255bXEI-SOLDVrV21WyBAseHw6zxEfOHs66Ic4XRMV2H2kYsV', webApp: 'AKfycbyCBaj7sPjfqXxA5olFyBl13FDmej7giHtBIVciS4d1nkwy-6oNlSk02K7GibtzCKYx' },
  { ten: 'Module 11 – Trợ lý Soạn giảng AI', trangThai: 'chay', capNhat: '2026-12-09', duAn: 'tro-ly-soan-giang', scriptId: '1PjzSM44k3qD-ZRhlcf5IYJAfcQcefYd1Kh3kzNQ3KjYgsRohjNU0ex4l', webApp: 'AKfycbwLe3lhiGxeNJE4EKvoTCHSooHSBePX6Z27n-dYK0pWNAZqlzsiKIc3AvS2UpnUzMJ8' },
  { ten: 'SmartSchool Module 11 – Bài dạy tương tác', trangThai: 'chay', capNhat: '2026-12-27', duAn: 'bai-day-tuong-tac', scriptId: '14moBxqVfIeJcpJyXry9ZERJgz-mQNMGXpmixKJafkoAoJuOuMxH11VTU', webApp: 'AKfycbxAIFgLeR9XKtvnATD5rWqJYJhqJnl8qe9vWdFYZNxRMZb44yrtSiE_s0nZo9966Vx-' },
  { ten: 'Module 1 – Phân phối chương trình & Tích hợp', trangThai: 'chay', capNhat: '2026-09-30', duAn: 'ppct-module1', scriptId: '1j0Ra7TrxxLAOkjTaA2Aq_n8eiUCsvRIPFaNeUTFS2qV6Bd4J4Oohlyo6', webApp: 'AKfycbwR1VCBfas5mfaIE4JfnO4poG5NXwbpbBQvx3lHzxsdisCJ4_XOnSavGfEIdTQ0SLgb' },
  { ten: 'Module 2 – Kế hoạch giáo dục (Phụ lục 2)', trangThai: 'chay', capNhat: '2026-09-30', duAn: 'ke-hoach-to-khoi', scriptId: '1r1po-PyjmnLylcdaNQC3hBChP63bUJE3X-Ho_WVsUNvuCU1tSDuT4sHt', webApp: 'AKfycbyx-4Aq8RSubdNCoDDVe8mt_2MR8jQ4NSdQP3xujyu4MnPuTgVl-ovutZSVCBi_YbCC' },
  { ten: 'Module 6 – KHBD GV bộ môn', trangThai: 'chay', capNhat: '2026-11-25', duAn: 'smartschool', scriptId: '1IMhWsNesPaG1UlC3AlARWgEEN9r_JVrQgMEpPEHM8XcWWu3BnYqAMOsF', webApp: 'AKfycbxxYh-72U8VJS8wJqNcL3q-9U2dM0XEgvBm24NCEVSwEujDKp21cr-Xl5EMoJeOoKG-sg' },
  { ten: 'Module 7 – KHBD GV chủ nhiệm (Phụ lục 3)', trangThai: 'chay', capNhat: '2026-11-08', duAn: 'smartschool', scriptId: '1wf-z-XoGcPegW9p4TRYaPV1SOw3XowBIFHqBKkZ_k1nh-KhpLrf8i90b', webApp: 'AKfycbynw2rxDH5PzN8mw6zVbmZGuDamIClacS9lQpSb8dvm7OybMVkVCEdu3Y1TwuZcu--I' },
  { ten: 'KHBD GVCN V2', trangThai: 'chay', capNhat: '2026-11-10', duAn: 'smartschool', scriptId: '1uXadkuauL_s7U7YaLab3L3JrK4pKpw6kJSrjkzGeaDQbnnUwjTy9Bhdt', webApp: 'AKfycbw9GvGhtLYapVxuWhE1_b2iXXaseZXAPNVt_UY1GiO4_6468SIuvOx0_YgMKKzLmv7Heg', ghiChu: 'Liên kết là bản trang chủ đang dùng; còn một bản xem trước phiên bản 3.' },
  { ten: 'EduStudio (cổng SmartSchool)', trangThai: 'chay', capNhat: '', duAn: 'smartschool', scriptId: '1AgTPmAanEEyDuA_vP8A0jTY_XjVlck4e-lKaxhdFzmHJzNwvpxtsZFz7', webApp: 'AKfycbwJqIqMT_cHHm6wq5C3YuYY9vmisbWDZN707MBKWiJZRXLogdRFnOg6wwhY7uDHFJTE' },
  { ten: 'SmartSchool KHBD Lab', trangThai: 'google', capNhat: '2026-11-06', duAn: 'smartschool-lab', scriptId: '1c6yRerhIr-l3c-QTGJ6miXK8Fa52kz37vrNIiE8A_uFlIlOjQh-nUdH6', webApp: 'AKfycbwtKGWUF4OK85mFgoWGjk03yOzziNx61PWQBg4q9DpY2Fqwd1v_oRCuLyLsQ0Nt6RAw' },
  { ten: 'Lớp Học Thông Minh', trangThai: 'chay', capNhat: '2026-12-27', duAn: 'so-lien-lac', scriptId: '11mzGlI0kDZ4DySE3wW5eDuKTqYexIRE4nPtYhRDb4lwjR-l03M0IY9c-', webApp: 'AKfycbwEFRGlRaODzm3gzr1XRuoMFfAlIZgeX6ePKNnA1sLvl-ldPW9nw006hVCRbxwDnhsdlw' },
  { ten: 'Lớp Học Thông Minh – bản thử 27/12', trangThai: 'phuTro', capNhat: '2026-12-27', duAn: 'so-lien-lac', scriptId: '1wAJNATzWfOYztt2HEA7_4XQRki9p6NQ5oRvnJU4MimkWYYOl5n9uPy0f', ghiChu: 'Bản thử nghiệm, dùng Sheet thử riêng.' },
  { ten: 'Trường học 5.0', trangThai: 'chay', capNhat: '2026-11-08', duAn: 'truonghoc50', scriptId: '1CpYVmoYdm4u_2ZzdQYc-PX3hBJJexH71ISiTtypW9NaUGQz4A3KYkID_', webApp: 'AKfycbxXjH7Qsu4TxMnzryqURclEMRcud89vq3TV5wP-xotKiojMYvVkrjYPCB5AHQWUaFdF', ghiChu: 'Còn 9 bản triển khai cũ (phiên bản 18 đến 26).' },
  { ten: 'Phiếu dự giờ', trangThai: 'chay', capNhat: '2026-12-24', duAn: 'phieu-du-gio', scriptId: '17LgXdWh1Rdkpuc3PjG4lOhnEr0zC9S1Bf6jk72msHfO5X0GRf5nzyf9a', webApp: 'AKfycbwyT9kA-EIbvknhFTFLtBiWLhTtrSg95XQGT5aUfoRRmDhlnG5qNXli_Xp7iweKCJU4' },
  { ten: 'Kho bài giảng', trangThai: 'phuTro', capNhat: '', duAn: 'khobaigiang', scriptId: '1xvTkPwg2skmqFKqWXGGLXxR40Kktkg1EyiCCCSsxxo3ZJHnT3WLIcT5o', ghiChu: 'Gắn trong Sheet nên không có trong danh sách trên Drive.' },
  { ten: 'TKB Multi', trangThai: 'phuTro', capNhat: '2026-11-13', duAn: 'tkb-cong-dong', scriptId: '1LhA6TyctlgeJorQWws4aXB9bgyufF2ZBYaoLPcWXBN_ss7RECGKCUlR9', ghiChu: 'Phần xử lý dữ liệu phía sau, không mở trực tiếp.' },
  { ten: 'TKB – Trường Tiểu học Trương Định', trangThai: 'chay', capNhat: '2026-11-02', duAn: 'tkb-truongdinh', scriptId: '10KB7TMKU3UgEpVfp0q4Ii3K9-CjaXiEqmLhw8BBj9H68Ta-TqQIdiJjK', webApp: 'AKfycbzsKWq_ShPk72XDVFUxGlptj4f8zaOBOPmG0Wta0m0ny9K7Rr5mtYDZiC5fK5wwMM_RuQ' },
  { ten: 'TKB – Trường Tiểu học Trần Quốc Toản', trangThai: 'chay', capNhat: '2026-10-27', duAn: 'tkb-tqt', scriptId: '1txc4SegCRzv9QdJRKhlqgE7ON4dr3YFi3528mnIwzyJdmpI2ribYn7z-', webApp: 'AKfycbww7iT5WKqN1FYUEXpw7NA6M_dLfIzFlxiR8Od9gp55oXOrb5LLGqQiooDy_p8oWPIc' },
  { ten: 'Thời khóa biểu – đang chạy', cu: true, trangThai: 'loi', capNhat: '2026-10-07', scriptId: '1Hl12l1iOSTF2ASMRx5erk1C-oo3HZsHHIlp-gXDwhSyBj6GpczSBlS_R', webApp: 'AKfycbx-V859aNHJ4C_Ol4ykCIiR5wLd4PPeDKMkBr_hELv9wOl-RgUL3GyTDwAnFohF6kNdZw', ghiChu: 'Mở ra trang trắng: tệp giao diện Timetable.html trong mã nguồn đang trống.' },
  { ten: 'Module 3 – Thời khoá biểu', cu: true, trangThai: 'chay', capNhat: '2026-09-26', scriptId: '14F3lkyWUgsrb2XbF0wd-UIKdjRQOyFeOu0pnmRQpX3XrymFtibsAuzzb', ghiChu: 'Còn mở được. Cần xác nhận còn dùng hay đã có TKB Trương Định thay. Trang có tên giáo viên nên không ghi liên kết ở đây.' },
  { ten: 'Thời khóa biểu – Bản bàn giao', cu: true, trangThai: 'chay', capNhat: '2026-09-19', scriptId: '1BPCQj4BpTnKmxYbcCudXdxmmGyulD3UA4w-DwA-0JZY_1-L-kfp2HTfP', webApp: 'AKfycbyTesGZV61C_osAoVp-GXYJhrwaihI-ggIKWFzZiCR1kBW1O-ka_uEw0yfygzadfIY', ghiChu: 'Còn mở được. Cần xác nhận còn dùng hay không.' },
  { ten: 'Vneduhub – ChatGPT', trangThai: 'chay', capNhat: '2026-09-25', scriptId: '1PRF2J3LXXXzQOVxzSVnTjmv9pqoOt2CdLbkNPPdwlDFcU95_kZTil5GA', webApp: 'AKfycbzA6bB9WjzvIHDTJMQS1jGQgkyp3qdokhfAmG3_S8kP1zu5-h8dkY1UQbNg_3ywTnZC', ghiChu: 'Kế hoạch giáo dục, kèm mô-đun TKB. Cần xác nhận còn dùng hay không.' },
  { ten: 'Dự án A (Module 7 – Kế hoạch bài dạy)', trangThai: 'chay', capNhat: '2026-09-17', scriptId: '1wJMlQSsjwCgw_TRAh_vfs1ImeEIiqMhKZ-eww9LaFHY5VcaLA9l5tcy9', webApp: 'AKfycbwJR6ccDNe2X1mJQcDgOTaaGg9dH75SzFRkGZuJ2WWeG8xC6s0ECfzQul7Fi5WMpkWqtA', ghiChu: 'Cùng chức năng với Module 7. Cần xác nhận còn dùng hay không.' },
  { ten: 'SmartSchool PL3', trangThai: 'chay', capNhat: '2026-09-14', scriptId: '1lYtPENpVyu8rRWwpDCO528y2Va5QEaPH0C4HtXGX-eTkmK26rM8jk88H', webApp: 'AKfycby8zQYQaO1jAbdOz4r8W6pKRfMjHCKHz5KG-ZoWRjDUsTmm8-YQu9IVDZOEY76aEOkr_A', ghiChu: 'Kho bài dạy Phụ lục 3. Cần xác nhận còn dùng hay không.' },
  { ten: 'Hoạch Định Giáo Dục (AI Studio)', trangThai: 'google', capNhat: '2026-09-17', scriptId: '1BFJ8gpQlJEltJdirHBi8RZ1KjSBi3B5D5kwnUNW0JVRmliiqv5ogaLQf', webApp: 'AKfycbw26OoPWU61Lfqjx1mRWCyh2yXn6os1bO9Qm93jilaqSQRJwYZv3Jl0azio9Z4rWvUA', ghiChu: 'Mã nguồn đặt quyền chỉ chủ tài khoản mở được.' },
  { ten: 'Module 8 – Kho tư liệu', trangThai: 'google', capNhat: '2026-09-27', duAn: 'kho-tu-lieu', scriptId: '1IPAtAtmku_FKQMCLws4MtCxuB8N0dBi17H4D2R8Lrw1j-enaPI94WJPD', ghiChu: 'Từ 28/12/2026 chỉ tài khoản quản trị mở được.' },
  { ten: 'Sổ tay Chế độ Giáo viên 2025 (tính phụ trội)', trangThai: 'chay', capNhat: '2026-09-14', duAn: 'so-tay-che-do', scriptId: '1vp0IGGjTN_bXsOcAzEcounRgTJmP8suRX0G4VMc9C_8K2KvFeEHijQqO', webApp: 'AKfycbyJJCVY3iJjgXfxAyTCXjjT0zGP94oskAXT5dM_B1iVBB7EWpzbv_gPbNF4JM74MdZk' },
  { ten: 'Học liệu số Toán 5 – Hỗn số', trangThai: 'chay', capNhat: '2026-09-27', duAn: 'toan5-hon-so', scriptId: '1FZJHD-YUCY5a1BCy7q7KWD3b5PeX6A8rLOhxFb9unJsDPshNa2bMd1oP', webApp: 'AKfycbxmEFejNFZXSMC5quuBJoRGCopY40n3NjxBdIkzNa2KKn6f9G2rolGsevh5P4AgBhCN' },
  { ten: 'Tiếng Anh Chuyên Môn', trangThai: 'google', capNhat: '2026-10-05', duAn: 'tieng-anh-chuyen-mon', scriptId: '1xTX5TsM2VRhEwAVd1IFf1LP94_afGkOz0e4X0dZo4XXdBIl1xmPbD7l6', webApp: 'AKfycbzZydlnNm3smiztqP2bdKDs_pqMem6oDz6tC3sUs8417nkrrlxrlFCvnWWqztPAJN_8LQ' },
  { ten: 'KHBD Lớp 2 – Dữ liệu nguồn', trangThai: 'phuTro', capNhat: '2026-10-19', scriptId: '1F9bl0pzVB1x8NowJLht__U4e6O_56QnY2wo2KZxl5Z3wGIsR2uOsYdD1', ghiChu: 'Trả về dữ liệu KHBD Khối 2 (5 môn), không có giao diện.' },
  { ten: 'hcmtranle Dashboard', trangThai: 'google', capNhat: '2026-09-14', duAn: 'hcmtranle-dashboard', scriptId: '17G3n4u4bSyQCFZp58neVKLr-mVa52m5S4lOl3mwspJWa9yfZlzkIBH1t', ghiChu: 'Từ 28/12/2026 chỉ tài khoản quản trị mở được.' },
  { ten: 'dashboard-cong-viec-co-thay (API)', trangThai: 'phuTro', capNhat: '2026-11-25', scriptId: '1Ohhqspk0fyaMmBi5cSPecELLhyWVaE__wjqCrPA2J11CFNPDPUrCo-i7', ghiChu: 'Phần xử lý dữ liệu phía sau, không mở trực tiếp.' },
  { ten: 'Dashboard Công việc v1 (Gemini)', trangThai: 'phuTro', capNhat: '2026-12-28', ghiChu: 'Gắn trong Google Sheet, Sheet còn cập nhật sáng 28/12. Dữ liệu cá nhân nên không ghi liên kết ở đây.' },
  { ten: 'Dashboard Yourfriend.ai', trangThai: 'phuTro', capNhat: '2026-11-25', duAn: 'yourfriend', ghiChu: 'Phần xử lý dữ liệu phía sau, không mở trực tiếp. Liên kết giữ riêng.' },
  { ten: 'Mstock Data API', trangThai: 'phuTro', capNhat: '2026-11-04', duAn: 'mstock', scriptId: '1oEOtV9keUtqt51CKNbgP6_krKnRu-lRrLj1TWJ0wrhK5wp40CJ1RrIWD', ghiChu: 'Phần xử lý dữ liệu phía sau, không mở trực tiếp.' },
  { ten: 'Mstock Signal Log', trangThai: 'phuTro', capNhat: '', duAn: 'mstock', scriptId: '18S3Md1BIEpqzN6j9rW1JBlELIno4MCDs_hzeq019ayDSy4W88MOHIAPO', ghiChu: 'Phần xử lý dữ liệu phía sau, không mở trực tiếp. Gắn trong Sheet.' },
  { ten: 'Stock_Gold_Analytics', trangThai: 'google', capNhat: '2026-10-22', scriptId: '1aQcr9kl6yR7wU8_8qiuUGcgaz_0huwYWHmlCOQKuM2Qp0uPPozAyovSJ', webApp: 'AKfycbzixAZYXM_Io9Tox6-nD-puev2Pkn_5g67znNxEWPpRuGtJnKYP1o73oz1KnJ8Sy7XE9A', ghiChu: 'Ngoài phạm vi theo xác nhận ngày 24/12/2026: tài chính chỉ giữ Mstock.' },
  { ten: 'than-so-hoc-ai-generator', trangThai: 'phuTro', capNhat: '2026-10-26', duAn: 'thansohoc', scriptId: '1gW3NQXnDeqnMPg--9lV-KKXbhE7jeNmK0UJoAT6D5_z_9qMVpGHsGEwM', ghiChu: 'Phần xử lý dữ liệu phía sau, không mở trực tiếp.' },
  { ten: 'than-so-hoc-pythagoras', trangThai: 'chay', capNhat: '2026-10-23', duAn: 'thansohoc', scriptId: '1CUhTPpFrsK8UJd47FLQzMLOtjeE3IBQJhScezHmAjCFiW6CJX8rYav4l', webApp: 'AKfycbwnLtezQwR4JGCPAMXRRro09Yim5l_-Zoz2Y1qOfUBRguDh2j5I7JjkRIHt1Mbg1Ogp' },
  { ten: 'Đếm lượt truy cập trang chủ', trangThai: 'phuTro', capNhat: '', duAn: 'trangchu', scriptId: '1PloJiqR14YgaequZc2Udy2JvzsycK-RYAUlpr2h-iNkqBdBw7dh_mVjs', ghiChu: 'Phần xử lý dữ liệu phía sau, không mở trực tiếp. Gắn trong Sheet.' },
  { ten: 'Bản tin sáng hợp nhất', trangThai: 'phuTro', capNhat: '2026-12-18', duAn: 'ban-tin-sang', scriptId: '1xCkltgMl-Jv0mPxVmQgzG_5sAWb_i1i_tSpxfEePIP0fvCekhmUOyl0L', ghiChu: 'Gửi email theo lịch, không có giao diện.' },
  { ten: 'dashboard-scraper', trangThai: 'phuTro', capNhat: '2026-07-26', ghiChu: 'Từ 28/12/2026 chỉ tài khoản quản trị mở được. Liên kết giữ riêng.' },
  { ten: 'Trivial public test', trangThai: 'phuTro', capNhat: '2026-11-25', scriptId: '1WwnVld51-6e-7z-xl37q_FMaohdKDu01jNzhztsSILuXIRKbRI7m2vmU', ghiChu: 'Bản thử, tên gốc có ghi "xoá sau".' },
  { ten: 'Dự án không có tiêu đề (15/10, bản 1)', trangThai: 'loi', capNhat: '2026-10-15', scriptId: '1uHLqMNDKZvxXdzV0hqtt9rir0F1DTybF_FjLVyzRKA7Aw2Ovd_Zi-mlC', ghiChu: 'Mở ra trang báo lỗi.' },
  { ten: 'Tạo ảnh Meta.ai', trangThai: 'chuaTrienKhai', capNhat: '2026-11-14', scriptId: '1EHuHHskx70I0AH7Pf7h2VBtyoh_Vskb3C3zLCPAiyROfk7Otvd_JuEpv', ghiChu: 'Chuyển ảnh vào kho ảnh của kênh YouTube, có hàm đặt lịch mỗi 6 tiếng.' },
  { ten: 'Khảo sát TH 5.0', trangThai: 'chuaTrienKhai', capNhat: '2026-10-20', scriptId: '1Wd7VLSjETyNg1eYXRcBLaE6BolF44zQrRAN5ZNBTawgP6Yl-ftTpU1VH' },
  { ten: 'Khảo sát dự án', trangThai: 'chuaTrienKhai', capNhat: '2026-10-20', scriptId: '18rWrLtX4s0dhCh9SfjjXCVLhzsmoXmanJIxchitPrTquCWCWNOBR4wf_' },
  { ten: 'Tạo Forms (Cô Hương)', trangThai: 'chuaTrienKhai', capNhat: '2026-10-17', scriptId: '1vQ4OPr_OQJAAE7zKxVt0ujr3u708DBwlZCTnePnxdOSLSnABFw7QaWcW' },
  { ten: 'Cập nhật thông tin lý lịch CB-GV-CNV 2026-2027', trangThai: 'chuaTrienKhai', capNhat: '2026-09-25', scriptId: '1qEcKRftv7IS70wVSkmLueMXl5-TpDhjYABfNQgTiwN6bTnyJWd6_2tH0' },
  { ten: 'Lọc sách giáo viên tạo JSON', trangThai: 'chuaTrienKhai', capNhat: '2026-09-18', scriptId: '15-IZT_-TZtu7EA7Umy95TU0sTdv8ZWvktIF9yb-ednLKo-NwWd8v7Svh' },
  { ten: 'Báo chí cô thầy V2', trangThai: 'chuaTrienKhai', capNhat: '2026-08-12', scriptId: '1oFIvnZer6_1RvT1yMbGcZjX452lwvT10E78wF1gc1cbOtPui2z_n451e' },
  { ten: 'bao-chi', trangThai: 'chuaTrienKhai', capNhat: '2026-08-13', ghiChu: 'Liên kết giữ riêng.' },
  { ten: 'Daily Comprehensive News Report', trangThai: 'chuaTrienKhai', capNhat: '2026-07-27', ghiChu: 'Liên kết giữ riêng.' },
  { ten: 'auto_send_draft_email.gs', trangThai: 'chuaTrienKhai', capNhat: '2026-07-06', ghiChu: 'Liên kết giữ riêng.' },
  { ten: 'Tổng hợp tin tức, gửi mail sau 5 phút', trangThai: 'chuaTrienKhai', capNhat: '2026-07-06', ghiChu: 'Liên kết giữ riêng.' },
  { ten: 'Dự án không có tiêu đề (15/10, bản 2)', trangThai: 'chuaTrienKhai', capNhat: '2026-10-15', scriptId: '1iB8LpcDXc2fuHVw6_1NR1PvCRcoQOAPYNnIVYa0Vt_d5QshBXAbcMLG0' },
  { ten: 'Dự án không có tiêu đề (17/09)', trangThai: 'chuaTrienKhai', capNhat: '2026-09-17', scriptId: '1hfaQF6MG--VJe24X-2PFa_zvNs9l8kBokmgNxgvsDCvv3NNXND8gyOdQ' },
  { ten: 'Dự án không có tiêu đề (15/09)', trangThai: 'chuaTrienKhai', capNhat: '2026-09-15', scriptId: '13s0QuuphuBw-qYyTIjgyRAv6Iqsv3WFZ6NfBMHp1TF2tQaV25GQPkkEV' },
];
