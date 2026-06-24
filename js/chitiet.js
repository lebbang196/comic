/*
=================================================================
  chitiet.js — JavaScript dành riêng cho trang chi tiết truyện
=================================================================

  GIẢI THÍCH CẤU TRÚC FILE JS:
  File này chứa các hàm xử lý tương tác của trang chi tiết.
  Các hàm chung như quay lại đầu trang đã có trong index.js rồi.

  Nội dung file này:
  1. Biến toàn cục (global variables)
  2. Hàm tạo danh sách chapter
  3. Hàm sắp xếp chapter
  4. Hàm mở rộng/thu gọn synopsis
  5. Hàm chọn sao đánh giá
  6. Hàm gửi bình luận
  7. Hiệu ứng scroll cho "Truyện liên quan"
  8. Hàm theo dõi truyện
  9. Khởi động khi trang tải xong

=================================================================
*/

/* ================================================================
   1. BIẾN TOÀN CỤC
   GIẢI THÍCH biến toàn cục:
   Những biến khai báo ngoài hàm thì có thể dùng ở MỌI hàm.
   Giống như "bảng ghi nhớ" dùng chung cho cả chương trình.
================================================================ */

// Tổng số chapter của truyện
const TONG_CHAPTER = 266;

// Theo dõi trạng thái sắp xếp: "desc" = mới nhất trước, "asc" = cũ nhất trước
let thuTuHienTai = "desc";

// Điểm sao người dùng đang chọn (0 = chưa chọn)
let soSaoDaChon = 0;

// Trạng thái theo dõi truyện
let dangTheoDoi = false;

// Trạng thái synopsis: false = đang ẩn, true = đang hiện hết
let synopsisMoRong = false;

/* ================================================================
   2. TẠO DANH SÁCH CHAPTER
   GIẢI THÍCH:
   Thay vì viết tay 266 cái <div> cho 266 chapter trong HTML,
   ta dùng JS để TỰ ĐỘNG tạo ra chúng bằng vòng lặp.
   Đây là lý do JS quan trọng: tự động hóa việc lặp đi lặp lại.
================================================================ */
function taoChapterGrid(thuTu) {
  /*
    BƯỚC 1: Lấy phần tử HTML có id="chapterGrid"
    document.getElementById() → tìm element theo id
    Kết quả lưu vào biến "grid" để dùng bên dưới.
  */
  const grid = document.getElementById("chapterGrid");

  /*
    BƯỚC 2: Tạo mảng số từ 1 đến TONG_CHAPTER
    Array.from({ length: 266 }) → tạo mảng 266 phần tử trống
    (_, i) => i + 1 → hàm biến đổi: vị trí i → số i+1
    Kết quả: [1, 2, 3, ..., 266]
    
    GIẢI THÍCH Arrow function (_, i) => i + 1:
    Đây là cách viết ngắn của: function(_, i) { return i + 1; }
    Dấu "_" nghĩa là tham số không dùng đến (quy ước bỏ qua).
  */
  let danhSachChapter = Array.from({ length: TONG_CHAPTER }, (_, i) => i + 1);

  /*
    BƯỚC 3: Đảo ngược mảng nếu cần
    Nếu thuTu = "desc" (mới nhất trước) → đảo ngược: [266, 265, ..., 1]
    Nếu thuTu = "asc"  (cũ nhất trước) → giữ nguyên: [1, 2, ..., 266]
    
    GIẢI THÍCH [...danhSachChapter]:
    Dấu "..." (spread operator) tạo bản SAO của mảng.
    Nếu không sao chép, .reverse() sẽ thay đổi mảng gốc luôn.
  */
  if (thuTu === "desc") {
    danhSachChapter = [...danhSachChapter].reverse();
  }

  /*
    BƯỚC 4: Tạo HTML cho từng chapter bằng .map() rồi ghép lại
    
    GIẢI THÍCH .map():
    map() lặp qua từng phần tử và trả về giá trị mới.
    Ở đây: mỗi số chapter → 1 chuỗi HTML
    
    GIẢI THÍCH Template Literal (dấu backtick `...`):
    Cho phép nhúng biến vào chuỗi bằng ${biến}.
    Thay thế cách nối chuỗi cũ: "Chapter " + soChapter.
    
    GIẢI THÍCH .join(""):
    Sau .map() ta có mảng chuỗi ["<div>...</div>", "<div>...</div>", ...]
    .join("") ghép tất cả thành 1 chuỗi dài (không có dấu phân cách).
  */
  const htmlChapters = danhSachChapter
    .map((soChapter) => {
      // Chapter có số lớn nhất = chapter mới nhất
      const laMoiNhat = soChapter === TONG_CHAPTER;
      // 3 chapter gần nhất có badge "MỚI"
      const laMoi = soChapter >= TONG_CHAPTER - 2;

      /*
      GIẢI THÍCH template literal nhiều dòng:
      Dùng backtick `` thay nháy đơn '' để viết HTML nhiều dòng.
      ${...} nhúng biểu thức JavaScript vào giữa chuỗi.
    */
      return `
      <div 
        class="chapter-item ${laMoiNhat ? "chapter-moi" : ""}"
        onclick="moChapter(${soChapter})"
        title="Chapter ${soChapter}"
      >
        <span>Chapter ${soChapter}</span>
        ${laMoi ? '<span class="badge-moi">MỚI</span>' : ""}
      </div>
    `;
      /*
      GIẢI THÍCH toán tử ba ngôi (ternary operator):
      đieuKien ? giaTriNeu_Dung : giaTriNeu_Sai
      Viết gọn thay vì dùng if/else.
      Ví dụ: laMoiNhat ? "chapter-moi" : ""
      → nếu laMoiNhat đúng thì thêm class "chapter-moi", ngược lại chuỗi rỗng
    */
    })
    .join("");

  /*
    BƯỚC 5: Đặt HTML đã tạo vào trong grid
    innerHTML = ... → ghi đè toàn bộ nội dung bên trong element
  */
  grid.innerHTML = htmlChapters;
}

/* ================================================================
   3. SẮP XẾP CHAPTER
   Được gọi khi bấm nút "Mới nhất" hoặc "Cũ nhất"
================================================================ */
function sortChapters(thuTu) {
  /*
    BƯỚC 1: Lưu thứ tự mới vào biến toàn cục
  */
  thuTuHienTai = thuTu;

  /*
    BƯỚC 2: Cập nhật class "sort-active" cho 2 nút
    Lấy cả 2 nút ra → xóa class "sort-active" của nút cũ → thêm vào nút mới.
    
    GIẢI THÍCH classList:
    .classList.add("ten-class")    → thêm class
    .classList.remove("ten-class") → xóa class
    .classList.toggle("ten-class") → thêm nếu chưa có, xóa nếu có rồi
  */
  const nutMoi = document.getElementById("sortMoi");
  const nutCu = document.getElementById("sortCu");

  // Xóa active khỏi cả 2 nút trước
  nutMoi.classList.remove("sort-active");
  nutCu.classList.remove("sort-active");

  // Thêm active vào nút được chọn
  if (thuTu === "desc") {
    nutMoi.classList.add("sort-active");
  } else {
    nutCu.classList.add("sort-active");
  }

  /*
    BƯỚC 3: Tạo lại danh sách chapter với thứ tự mới
  */
  taoChapterGrid(thuTu);
}

/* ================================================================
   4. MỞ RỘNG / THU GỌN SYNOPSIS
   GIẢI THÍCH toggle pattern:
   Một biến boolean (true/false) đại diện cho 2 trạng thái.
   Mỗi lần gọi hàm → đảo trạng thái (toggle).
================================================================ */
function toggleSynopsis() {
  const text = document.getElementById("synopsisText");
  const btn = document.getElementById("btnSynopsis");

  /*
    GIẢI THÍCH !synopsisMoRong:
    Dấu ! (NOT) đảo ngược boolean.
    false → true, true → false.
    Gọi là "toggle" (bật/tắt).
  */
  synopsisMoRong = !synopsisMoRong;

  if (synopsisMoRong) {
    // Đang thu gọn → mở rộng
    text.classList.remove("synopsis-hidden"); // Bỏ giới hạn 3 dòng
    btn.textContent = "▲ Thu gọn"; // Đổi text nút
  } else {
    // Đang mở rộng → thu gọn
    text.classList.add("synopsis-hidden"); // Thêm lại giới hạn 3 dòng
    btn.textContent = "▼ Xem thêm";
  }
}

/* ================================================================
   5. CHỌN SAO ĐÁNH GIÁ
   Được gọi khi click vào từng ngôi sao trong form bình luận
================================================================ */
function chonSao(soSao) {
  soSaoDaChon = soSao; // Lưu điểm đã chọn

  /*
    Lấy tất cả element có class "star-pick"
    querySelectorAll() → trả về NodeList (giống mảng)
    Dùng forEach() để lặp qua từng sao.
  */
  const tatCaSao = document.querySelectorAll(".star-pick");

  tatCaSao.forEach((sao) => {
    /*
      GIẢI THÍCH dataset.value:
      Trong HTML ta có: data-value="3"
      JS đọc bằng: element.dataset.value → "3" (chuỗi)
      Dùng parseInt() để chuyển "3" → số 3 để so sánh.
      
      Nếu số sao ≤ soSao được chọn → sáng lên (class "active")
      Ngược lại → tắt đi (xóa class "active")
    */
    const giaTri = parseInt(sao.dataset.value);
    if (giaTri <= soSao) {
      sao.classList.add("active");
    } else {
      sao.classList.remove("active");
    }
  });
}

/*
  GIẢI THÍCH sự kiện hover cho sao:
  Khi di chuột qua sao → preview (hiện sao sáng tạm thời).
  Khi rời chuột → trở về trạng thái đã chọn.
  Cần gắn event listener sau khi DOM đã tải xong.
*/
function ganSuKienSao() {
  const tatCaSao = document.querySelectorAll(".star-pick");

  tatCaSao.forEach((sao) => {
    // Khi di chuột vào
    sao.addEventListener("mouseenter", () => {
      const giaTri = parseInt(sao.dataset.value);
      tatCaSao.forEach((s) => {
        if (parseInt(s.dataset.value) <= giaTri) {
          s.classList.add("active");
        } else {
          s.classList.remove("active");
        }
      });
    });

    // Khi rời chuột → khôi phục về điểm đã chọn
    sao.addEventListener("mouseleave", () => {
      tatCaSao.forEach((s) => {
        const giaTri = parseInt(s.dataset.value);
        if (giaTri <= soSaoDaChon) {
          s.classList.add("active");
        } else {
          s.classList.remove("active");
        }
      });
    });

    // Khi click → lưu điểm
    sao.addEventListener("click", () => {
      chonSao(parseInt(sao.dataset.value));
    });
  });
}

/* ================================================================
   6. GỬI BÌNH LUẬN
   Thêm bình luận mới vào đầu danh sách (không reload trang)
================================================================ */
function guiBinhLuan() {
  /*
    BƯỚC 1: Lấy dữ liệu từ form
    .value → lấy giá trị người dùng đã nhập
    .trim() → xóa khoảng trắng thừa đầu/cuối
  */
  const ten = document.getElementById("inputTen").value.trim();
  const noiDung = document.getElementById("inputNoiDung").value.trim();

  /*
    BƯỚC 2: Kiểm tra dữ liệu hợp lệ
    Nếu ô nội dung trống → thông báo và dừng hàm (return).
    Dấu || nghĩa là "HOẶC" — nếu noiDung rỗng OR chỉ có khoảng trắng.
  */
  if (!noiDung) {
    alert("Vui lòng nhập nội dung bình luận!");
    return; // Dừng hàm tại đây, không thực hiện tiếp
  }

  /*
    BƯỚC 3: Xử lý tên (nếu để trống thì dùng "Ẩn danh")
    Dùng toán tử || (OR): nếu ten là chuỗi rỗng (falsy) thì dùng "Ẩn danh"
  */
  const tenHienThi = ten || "Ẩn danh";

  /*
    BƯỚC 4: Tạo chữ cái đầu cho avatar
    .split(" ") → tách tên thành mảng từng từ: ["Hoàng", "Nam"]
    .map(tu => tu[0]) → lấy ký tự đầu mỗi từ: ["H", "N"]
    .join("") → ghép lại: "HN"
    .slice(0, 2) → chỉ lấy tối đa 2 ký tự
    .toUpperCase() → in hoa
  */
  const kyTuDau = tenHienThi
    .split(" ")
    .map((tu) => tu[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  /*
    BƯỚC 5: Tạo chuỗi sao dựa trên điểm đã chọn
    Nếu chưa chọn (soSaoDaChon = 0) thì mặc định 5 sao.
    "★".repeat(5) → "★★★★★"
    "☆".repeat(5 - 5) → "" (rỗng)
  */
  const diem = soSaoDaChon || 5;
  const chuoiSao = "★".repeat(diem) + "☆".repeat(5 - diem);

  /*
    BƯỚC 6: Tạo element HTML mới bằng JavaScript
    
    GIẢI THÍCH createElement vs innerHTML:
    Có 2 cách tạo HTML bằng JS:
    Cách 1: document.createElement("div") → an toàn hơn
    Cách 2: element.innerHTML = "..." → đơn giản hơn
    
    Ở đây dùng cách 2 với một div mới vì đơn giản hơn cho người học.
  */
  const divMoi = document.createElement("div");
  divMoi.className = "binh-luan-item";

  /*
    GIẢI THÍCH innerHTML với template literal:
    Viết HTML trực tiếp vào element.
    Dùng template literal để nhúng biến tên, sao, nội dung vào.
  */
  divMoi.innerHTML = `
    <div class="bl-avatar">${kyTuDau}</div>
    <div class="bl-noidung">
      <div class="bl-meta">
        <strong>${tenHienThi}</strong>
        <span class="bl-stars">${chuoiSao}</span>
        <span class="bl-time">Vừa xong</span>
      </div>
      <p>${noiDung}</p>
    </div>
  `;

  /*
    BƯỚC 7: Thêm element mới vào ĐẦU danh sách
    insertBefore(newNode, referenceNode) → chèn newNode TRƯỚC referenceNode
    .firstChild → phần tử con đầu tiên
    Kết quả: comment mới nhất hiện trên cùng.
  */
  const danhSach = document.getElementById("danhSachBinhLuan");
  danhSach.insertBefore(divMoi, danhSach.firstChild);

  /*
    BƯỚC 8: Reset form về trạng thái ban đầu
    Xóa nội dung đã nhập, đặt lại điểm sao.
  */
  document.getElementById("inputTen").value = "";
  document.getElementById("inputNoiDung").value = "";
  soSaoDaChon = 0;
  chonSao(0); // Tắt hết sao

  // Thông báo thành công (có thể thay bằng popup đẹp hơn sau)
  alert("Đã gửi bình luận thành công! Cảm ơn bạn ❤");
}

/* ================================================================
   7. MỞ CHAPTER
   Được gọi khi click vào một chapter trong danh sách
================================================================ */
function moChapter(soChapter) {
  /*
    GIẢI THÍCH: Chuyển trang kèm tham số trên URL.
    window.location.href → địa chỉ trang hiện tại
    "?chapter=5" → query string, truyền thông tin cho trang đọc.
    Trang đọc sẽ dùng URLSearchParams để đọc số chapter này.
  */
  window.location.href = `./trangdoc.html?chapter=${soChapter}`;
}

/* ================================================================
   8. THEO DÕI TRUYỆN
================================================================ */
function toggleTheoDoi() {
  dangTheoDoi = !dangTheoDoi; // Đảo trạng thái

  const btn = document.getElementById("btnTheodoi");

  if (dangTheoDoi) {
    btn.textContent = "✅ Đang Theo Dõi";
    btn.classList.add("dang-theo-doi"); // CSS sẽ đổi màu
  } else {
    btn.textContent = "🔔 Theo Dõi";
    btn.classList.remove("dang-theo-doi");
  }
}

/* ================================================================
   9. HIỆU ỨNG CUỘN (SCROLL ANIMATION)
   Khi cuộn đến section "Truyện liên quan" → hiệu ứng fade in
   
   GIẢI THÍCH Intersection Observer:
   Thay vì lắng nghe sự kiện "scroll" (chạy liên tục = tốn CPU),
   Intersection Observer thông báo khi element xuất hiện trong màn hình.
   Hiệu quả hơn, là cách hiện đại để làm scroll animation.
================================================================ */
function ganHieuUngScroll() {
  /*
    IntersectionObserver nhận 2 tham số:
    1. Callback function: chạy khi element thay đổi trạng thái hiển thị
    2. Options: cấu hình (threshold = bao nhiêu % thì kích hoạt)
  */
  const observer = new IntersectionObserver(
    (entries) => {
      /*
        entries là mảng các element đang được quan sát.
        Với mỗi entry, kiểm tra isIntersecting (có đang hiện trong màn hình không).
      */
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("section-show"); // Hiện ra
          entry.target.classList.remove("section-hidden"); // Bỏ ẩn
        }
      });
    },
    { threshold: 0.1 }, // Kích hoạt khi 10% element xuất hiện trong màn hình
  );

  // Quan sát section "Truyện liên quan"
  const sectionLienQuan = document.getElementById("sectionLienQuan");
  if (sectionLienQuan) {
    observer.observe(sectionLienQuan);
  }
}

/* ================================================================
   10. GẮN SỰ KIỆN CHO NÚT THEO DÕI
================================================================ */
function ganNutTheoDoi() {
  const btn = document.getElementById("btnTheodoi");
  if (btn) {
    btn.addEventListener("click", toggleTheoDoi);
  }
}

/* ================================================================
   KHỞI ĐỘNG — Chạy khi trang tải xong
   
   GIẢI THÍCH DOMContentLoaded:
   Sự kiện này kích hoạt khi HTML đã tải xong hoàn toàn.
   Cần chờ HTML tải xong mới thao tác được với element.
   
   Thứ tự thực hiện:
   1. Tải HTML
   2. DOMContentLoaded kích hoạt
   3. Chạy các hàm khởi tạo bên dưới
================================================================ */
document.addEventListener("DOMContentLoaded", () => {
  // Tạo danh sách chapter (mặc định mới nhất trước)
  taoChapterGrid("desc");

  // Gắn sự kiện hover/click cho các sao đánh giá
  ganSuKienSao();

  // Gắn hiệu ứng cuộn cho section liên quan
  ganHieuUngScroll();

  // Gắn sự kiện nút Theo dõi
  ganNutTheoDoi();

  console.log("✅ Trang chi tiết đã tải xong!");
});
