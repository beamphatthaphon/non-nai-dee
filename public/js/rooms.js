// หน้าห้องพัก: แสดงห้องทุกแบบของโรงแรม พร้อมเช็คห้องว่างตามวันที่ที่เลือก

const params = new URLSearchParams(window.location.search);
const els = {
  form: document.getElementById('searchForm'),
  checkIn: document.getElementById('checkIn'),
  checkOut: document.getElementById('checkOut'),
  guests: document.getElementById('guests'),
  pills: document.getElementById('categoryPills'),
  list: document.getElementById('roomList'),
  sub: document.getElementById('resultSub'),
};

let allRooms = [];
let category = '';

// ---------- ตั้งค่าวันที่เริ่มต้นจาก URL ----------
const today = todayStr();
els.checkIn.min = today;
els.checkIn.value = params.get('checkIn') && params.get('checkIn') >= today ? params.get('checkIn') : addDays(today, 1);
els.checkOut.value =
  countNights(els.checkIn.value, params.get('checkOut')) > 0 ? params.get('checkOut') : addDays(els.checkIn.value, 2);
els.checkOut.min = addDays(els.checkIn.value, 1);
els.guests.value = params.get('guests') || '2';

els.checkIn.addEventListener('change', () => {
  els.checkOut.min = addDays(els.checkIn.value, 1);
  if (countNights(els.checkIn.value, els.checkOut.value) < 1) els.checkOut.value = addDays(els.checkIn.value, 1);
});

els.form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (countNights(els.checkIn.value, els.checkOut.value) < 1) {
    els.checkOut.classList.add('is-invalid');
    return;
  }
  els.checkOut.classList.remove('is-invalid');
  history.replaceState(null, '', `rooms.html?${stayParams()}`);
  loadRooms();
});

els.guests.addEventListener('change', render);

// ปุ่มกรองประเภทห้อง (ทั้งหมด / ห้องพัก / สวีท / วิลล่า)
els.pills.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-category]');
  if (!btn) return;
  els.pills.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
  category = btn.dataset.category;
  render();
});

function stayParams(extra = {}) {
  return new URLSearchParams({
    checkIn: els.checkIn.value,
    checkOut: els.checkOut.value,
    guests: els.guests.value,
    ...extra,
  });
}

// ---------- โหลดข้อมูลจาก API ----------
async function loadRooms() {
  try {
    const q = new URLSearchParams({ checkIn: els.checkIn.value, checkOut: els.checkOut.value });
    allRooms = await API.get(`/api/rooms?${q}`);
    render();
  } catch (err) {
    els.list.innerHTML = `<div class="alert alert-warning">${escapeHtml(err.message)}</div>`;
  }
}

// ---------- แสดงผล ----------
function render() {
  const nights = countNights(els.checkIn.value, els.checkOut.value);
  const guests = Number(els.guests.value);
  const rooms = allRooms.filter((r) => !category || r.category === category);

  els.sub.textContent = `${formatDate(els.checkIn.value, true)} – ${formatDate(els.checkOut.value, true)} · ${nights} คืน · ${guests} ท่าน`;
  els.list.innerHTML = rooms.map((room, i) => roomRow(room, i, nights, guests)).join('');
}

function roomRow(room, index, nights, guests) {
  const roomsNeeded = Math.ceil(guests / room.maxGuests); // ผู้เข้าพักเยอะ อาจต้องใช้มากกว่า 1 ห้อง
  const available = room.availableRooms ?? room.totalRooms;
  const isFull = available < roomsNeeded;
  const total = room.price * nights * roomsNeeded;
  const detailUrl = `room.html?${stayParams({ slug: room.slug })}`;
  const bookUrl = `booking.html?${stayParams({ room: room.slug, rooms: roomsNeeded })}`;

  const status = isFull
    ? `<span class="nn-avail full"><i class="bi bi-calendar-x me-1"></i>ไม่ว่างในวันที่เลือก</span>`
    : `<span class="nn-avail ok"><i class="bi bi-check-circle me-1"></i>ว่างในวันที่เลือก · รวม ${nights} คืน${roomsNeeded > 1 ? ` (${roomsNeeded} ห้อง)` : ''} ${formatMoney(total)}</span>`;

  return `
    <article class="nn-room-row row g-4 g-lg-5 align-items-center">
      <div class="col-12 col-lg-6 ${index % 2 ? 'order-lg-2' : ''}">
        <a href="${detailUrl}"><img class="nn-room-img" src="${room.images[0]}" alt="ภาพประกอบห้อง ${escapeHtml(room.name)}" loading="lazy"></a>
      </div>
      <div class="col-12 col-lg-6">
        <p class="nn-eyebrow text-muted mb-2">${CATEGORY_LABELS[room.category]} · ${VIEW_LABELS[room.view]}</p>
        <h2 class="h3 fw-semibold mb-1">${escapeHtml(room.name)}</h2>
        <p class="nn-tagline mb-3">${escapeHtml(room.tagline)}</p>
        <p class="text-muted">${escapeHtml(room.description)}</p>
        <div class="nn-specs mb-3">
          <span><i class="bi bi-arrows-fullscreen"></i>${room.size} ตร.ม.</span>
          <span><i class="bi bi-people"></i>สูงสุด ${room.maxGuests} ท่าน</span>
          <span><i class="bi bi-moon"></i>${escapeHtml(room.bed)}</span>
        </div>
        <ul class="nn-highlights mb-4">${room.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}</ul>
        <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 pt-3 border-top">
          <div>
            <div class="small text-muted">เริ่มต้น</div>
            <div class="nn-price">${formatMoney(room.price)}<span class="fs-6 fw-normal text-muted"> /คืน</span></div>
            ${status}
          </div>
          <div class="d-flex gap-2">
            <a class="btn btn-light-line" href="${detailUrl}">รายละเอียด</a>
            ${isFull ? '<button class="btn btn-primary" disabled>ไม่ว่าง</button>' : `<a class="btn btn-primary" href="${bookUrl}">จองห้องนี้</a>`}
          </div>
        </div>
      </div>
    </article>`;
}

loadRooms();
