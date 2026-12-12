// หน้าแรก: ฟอร์มค้นหาห้องว่าง + แสดงตัวอย่างประเภทห้องจาก API

const searchForm = document.getElementById('searchForm');
const checkInInput = document.getElementById('checkIn');
const checkOutInput = document.getElementById('checkOut');
const guestsInput = document.getElementById('guests');
const nightsHint = document.getElementById('nightsHint');

// ค่าเริ่มต้น: เช็คอินพรุ่งนี้ พัก 2 คืน
const today = todayStr();
checkInInput.min = today;
checkInInput.value = addDays(today, 1);
checkOutInput.min = addDays(checkInInput.value, 1);
checkOutInput.value = addDays(checkInInput.value, 2);

function updateNightsHint() {
  const nights = countNights(checkInInput.value, checkOutInput.value);
  nightsHint.textContent = nights > 0 ? `${nights} คืน · ${formatDate(checkInInput.value, true)} – ${formatDate(checkOutInput.value, true)}` : '';
}

// เลื่อนวันเช็คเอาท์อัตโนมัติเมื่อเปลี่ยนวันเช็คอิน
checkInInput.addEventListener('change', () => {
  checkOutInput.min = addDays(checkInInput.value, 1);
  if (countNights(checkInInput.value, checkOutInput.value) < 1) {
    checkOutInput.value = addDays(checkInInput.value, 1);
  }
  checkOutInput.classList.remove('is-invalid');
  updateNightsHint();
});
checkOutInput.addEventListener('change', () => {
  checkOutInput.classList.remove('is-invalid');
  updateNightsHint();
});

// ตรวจสอบฟอร์มก่อนไปหน้าผลการค้นหา
searchForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!checkInInput.value || countNights(checkInInput.value, checkOutInput.value) < 1) {
    checkOutInput.classList.add('is-invalid');
    return;
  }
  const params = new URLSearchParams({
    checkIn: checkInInput.value,
    checkOut: checkOutInput.value,
    guests: guestsInput.value,
  });
  window.location.href = `rooms.html?${params}`;
});

updateNightsHint();

// โหลดห้องพักทุกแบบจาก API แล้วแสดงเป็นการ์ด (กดแล้วไปหน้ารายละเอียดห้อง)
async function loadRoomPreview() {
  const container = document.getElementById('roomPreview');
  try {
    const rooms = await API.get('/api/rooms');

    container.innerHTML = rooms
      .map(
        (room) => `
        <div class="col-12 col-md-6 col-lg-4">
          <a href="room.html?slug=${room.slug}" class="text-reset text-decoration-none">
            <div class="nn-card h-100">
              <img class="nn-room-thumb" src="${room.images[0]}" alt="ภาพประกอบห้อง ${escapeHtml(room.name)}" loading="lazy">
              <div class="p-3 p-lg-4">
                <p class="small text-muted mb-1">${CATEGORY_LABELS[room.category]} · ${VIEW_LABELS[room.view]} · ${room.size} ตร.ม.</p>
                <h3 class="h5 fw-semibold mb-1">${escapeHtml(room.name)}</h3>
                <p class="nn-tagline small mb-3">${escapeHtml(room.tagline)}</p>
                <div class="d-flex justify-content-between align-items-end">
                  <div><span class="small text-muted">เริ่มต้น</span><div class="nn-price">${formatMoney(room.price)}<span class="fs-6 fw-normal text-muted"> /คืน</span></div></div>
                  <span class="small fw-medium text-sea">ดูห้องนี้ <i class="bi bi-arrow-right"></i></span>
                </div>
              </div>
            </div>
          </a>
        </div>`
      )
      .join('');
  } catch (err) {
    container.innerHTML = `<div class="col-12"><div class="alert alert-warning mb-0">${escapeHtml(err.message)}</div></div>`;
  }
}

loadRoomPreview();
