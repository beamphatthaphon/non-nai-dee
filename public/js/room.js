// หน้ารายละเอียดห้อง: room.html?slug=garden-nest
// โหลดข้อมูลห้องจาก GET /api/rooms/:slug แล้วเช็คห้องว่างตามวันที่ที่เลือก

const params = new URLSearchParams(window.location.search);
const slug = params.get('slug');
const form = document.getElementById('stayForm');
const checkIn = document.getElementById('checkIn');
const checkOut = document.getElementById('checkOut');
const guests = document.getElementById('guests');
let room = null;
let checkToken = 0; // กันผลลัพธ์เก่าทับผลลัพธ์ใหม่เวลาเปลี่ยนวันที่เร็ว ๆ

// ---------- วันที่เริ่มต้น ----------
const today = todayStr();
checkIn.min = today;
checkIn.value = params.get('checkIn') && params.get('checkIn') >= today ? params.get('checkIn') : addDays(today, 1);
checkOut.value = countNights(checkIn.value, params.get('checkOut')) > 0 ? params.get('checkOut') : addDays(checkIn.value, 2);
checkOut.min = addDays(checkIn.value, 1);
guests.value = params.get('guests') || '2';

function showRoom(r) {
  document.title = `${r.name} — Non Nai Dee Beachfront Resort`;
  document.getElementById('crumb').textContent = r.name;
  document.getElementById('roomEyebrow').textContent = `${CATEGORY_LABELS[r.category]} · ${VIEW_LABELS[r.view]}`;
  document.getElementById('roomName').textContent = r.name;
  document.getElementById('roomTagline').textContent = `${r.nameTh} — ${r.tagline}`;
  const img = document.getElementById('roomImg');
  img.src = r.images[0];
  img.alt = `ภาพประกอบห้อง ${r.name}`;
  img.classList.remove('skeleton');
  document.getElementById('roomDesc').textContent = r.description;
  document.getElementById('specSize').textContent = `${r.size} ตร.ม.`;
  document.getElementById('specGuests').textContent = `${r.maxGuests} ท่าน / ห้อง`;
  document.getElementById('specView').textContent = VIEW_LABELS[r.view];
  document.getElementById('specTotal').textContent = `${r.totalRooms} ห้อง`;
  document.getElementById('specBed').textContent = r.bed;
  document.getElementById('roomPrice').textContent = formatMoney(r.price);
  document.getElementById('roomHighlights').innerHTML = r.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('');
  document.getElementById('roomAmenities').innerHTML = r.amenities.map((a) => `<span class="nn-chip">${escapeHtml(a)}</span>`).join('');
}

// ---------- เช็คห้องว่างและคำนวณราคา ----------
async function checkAvailability() {
  const status = document.getElementById('stayStatus');
  const btn = document.getElementById('bookBtn');
  const nights = countNights(checkIn.value, checkOut.value);

  checkOut.classList.toggle('is-invalid', nights < 1);
  if (!room || nights < 1) {
    document.getElementById('stayCalc').textContent = '-';
    document.getElementById('stayTotal').textContent = '-';
    status.innerHTML = '';
    btn.disabled = true;
    return;
  }

  const roomsNeeded = Math.ceil(Number(guests.value) / room.maxGuests);
  document.getElementById('stayCalc').textContent =
    `${formatMoney(room.price)} × ${nights} คืน${roomsNeeded > 1 ? ` × ${roomsNeeded} ห้อง` : ''}`;
  document.getElementById('stayTotal').textContent = formatMoney(room.price * nights * roomsNeeded);

  const token = ++checkToken;
  try {
    const q = new URLSearchParams({ checkIn: checkIn.value, checkOut: checkOut.value });
    const result = await API.get(`/api/rooms/${room.slug}?${q}`);
    if (token !== checkToken) return;
    const ok = result.availableRooms >= roomsNeeded;
    status.innerHTML = ok
      ? `<span class="nn-avail ok"><i class="bi bi-check-circle me-1"></i>ว่างในวันที่เลือก</span>`
      : `<span class="nn-avail full"><i class="bi bi-calendar-x me-1"></i>ไม่ว่างในวันที่เลือก ลองเปลี่ยนวันหรือดูห้องอื่น</span>`;
    btn.disabled = !ok;
  } catch (err) {
    status.textContent = err.message;
  }
}

checkIn.addEventListener('change', () => {
  checkOut.min = addDays(checkIn.value, 1);
  if (countNights(checkIn.value, checkOut.value) < 1) checkOut.value = addDays(checkIn.value, 1);
  checkAvailability();
});
checkOut.addEventListener('change', checkAvailability);
guests.addEventListener('change', checkAvailability);

form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!room || countNights(checkIn.value, checkOut.value) < 1) return;
  const q = new URLSearchParams({
    room: room.slug,
    checkIn: checkIn.value,
    checkOut: checkOut.value,
    guests: guests.value,
    rooms: Math.ceil(Number(guests.value) / room.maxGuests),
  });
  window.location.href = `booking.html?${q}`;
});

// ---------- ห้องอื่น ----------
async function loadOtherRooms() {
  const rooms = await API.get('/api/rooms');
  document.getElementById('otherRooms').innerHTML = rooms
    .filter((r) => r.slug !== slug)
    .slice(0, 3)
    .map(
      (r) => `
      <div class="col-12 col-md-4">
        <a href="room.html?slug=${r.slug}" class="text-reset text-decoration-none">
          <div class="nn-card h-100">
            <img class="nn-room-thumb" src="${r.images[0]}" alt="ภาพประกอบห้อง ${escapeHtml(r.name)}" loading="lazy">
            <div class="p-3">
              <h3 class="h6 fw-semibold mb-1">${escapeHtml(r.name)}</h3>
              <p class="small text-muted mb-0">${escapeHtml(r.tagline)} · เริ่มต้น ${formatMoney(r.price)}/คืน</p>
            </div>
          </div>
        </a>
      </div>`
    )
    .join('');
}

async function init() {
  try {
    if (!slug) throw new Error('ไม่พบห้องที่ต้องการ');
    room = await API.get(`/api/rooms/${encodeURIComponent(slug)}`);
    showRoom(room);
    checkAvailability();
  } catch (err) {
    document.getElementById('roomContent').classList.add('d-none');
    const box = document.getElementById('roomError');
    box.innerHTML = `${escapeHtml(err.message)} — <a href="rooms.html">ดูห้องพักทั้งหมด</a>`;
    box.classList.remove('d-none');
  }
  loadOtherRooms().catch(() => {});
}

init();
