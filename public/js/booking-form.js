// หน้าฟอร์มจอง: ใช้ทั้ง "เพิ่ม" (POST) และ "แก้ไข" (PUT ถ้ามี ?id= ใน URL)

const params = new URLSearchParams(window.location.search);
const editId = params.get('id'); // มี id = โหมดแก้ไข
const form = document.getElementById('bookingForm');
const f = {
  room: document.getElementById('room'),
  checkIn: document.getElementById('checkIn'),
  checkOut: document.getElementById('checkOut'),
  guests: document.getElementById('guests'),
  rooms: document.getElementById('rooms'),
  guestName: document.getElementById('guestName'),
  email: document.getElementById('email'),
  phone: document.getElementById('phone'),
  specialRequest: document.getElementById('specialRequest'),
  status: document.getElementById('status'),
};
const formAlert = document.getElementById('formAlert');
let roomTypes = [];

// ---------- การตรวจสอบฟอร์มก่อนส่ง (JavaScript + DOM) ----------
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^0\d{8,9}$/;

function setValid(input, ok, message) {
  input.classList.toggle('is-invalid', !ok);
  if (message) {
    const feedback = input.parentElement.querySelector('.invalid-feedback');
    if (feedback) feedback.textContent = message;
  }
  return ok;
}

function selectedRoom() {
  return roomTypes.find((r) => r._id === f.room.value);
}

function validateForm() {
  const room = selectedRoom();
  const guests = Number(f.guests.value);
  const rooms = Number(f.rooms.value);
  const results = [
    setValid(f.room, !!room),
    setValid(
      f.checkIn,
      !!f.checkIn.value && (editId || f.checkIn.value >= todayStr()),
      f.checkIn.value ? 'ไม่สามารถจองย้อนหลังได้' : 'กรุณาเลือกวันเช็คอิน'
    ),
    setValid(f.checkOut, countNights(f.checkIn.value, f.checkOut.value) >= 1),
    setValid(
      f.guests,
      guests >= 1 && (!room || guests <= room.maxGuests * rooms),
      guests < 1 ? 'อย่างน้อย 1 ท่าน' : `ห้องนี้พักได้ ${room?.maxGuests} ท่าน/ห้อง กรุณาเพิ่มจำนวนห้อง`
    ),
    setValid(f.rooms, rooms >= 1),
    setValid(f.guestName, f.guestName.value.trim().length >= 2),
    setValid(f.email, EMAIL_RE.test(f.email.value.trim())),
    setValid(f.phone, PHONE_RE.test(f.phone.value.replace(/[\s-]/g, ''))),
  ];
  return results.every(Boolean);
}

// ตรวจซ้ำทันทีเมื่อผู้ใช้แก้ช่องที่เคยผิด
form.addEventListener('input', (e) => {
  if (e.target.classList.contains('is-invalid')) validateForm();
});

// ---------- สรุปราคาแบบ real-time ----------
function updateSummary() {
  const room = selectedRoom();
  const nights = countNights(f.checkIn.value, f.checkOut.value);
  const roomCount = Math.max(Number(f.rooms.value) || 1, 1);

  document.getElementById('sumImg').src = room ? room.images[0] : '';
  document.getElementById('sumImg').classList.toggle('d-none', !room);
  document.getElementById('sumView').textContent = room ? `${VIEW_LABELS[room.view]} · ${room.size} ตร.ม.` : '';
  document.getElementById('sumName').textContent = room ? room.name : 'เลือกประเภทห้อง';
  document.getElementById('sumIn').textContent = f.checkIn.value ? formatDate(f.checkIn.value, true) : '-';
  document.getElementById('sumOut').textContent = f.checkOut.value ? formatDate(f.checkOut.value, true) : '-';
  document.getElementById('sumGuests').textContent = `${f.guests.value || 0} ท่าน · ${roomCount} ห้อง`;

  if (room && nights > 0) {
    document.getElementById('sumCalcLabel').textContent = `${formatMoney(room.price)} × ${nights} คืน × ${roomCount} ห้อง`;
    document.getElementById('sumSubtotal').textContent = formatMoney(room.price * nights * roomCount);
    document.getElementById('sumTotal').textContent = formatMoney(room.price * nights * roomCount);
  } else {
    document.getElementById('sumCalcLabel').textContent = 'ราคา';
    document.getElementById('sumSubtotal').textContent = '-';
    document.getElementById('sumTotal').textContent = '฿0';
  }
}

f.checkIn.addEventListener('change', () => {
  f.checkOut.min = addDays(f.checkIn.value, 1);
  if (countNights(f.checkIn.value, f.checkOut.value) < 1) f.checkOut.value = addDays(f.checkIn.value, 1);
});
f.specialRequest.addEventListener('input', () => {
  document.getElementById('requestCount').textContent = `${f.specialRequest.value.length}/500`;

  // สมาชิกแก้ไขได้เฉพาะการจองที่ยังเป็น "ยืนยันแล้ว"
  if (!Auth.isAdmin() && b.status !== 'confirmed') {
    form.querySelectorAll('input, select, textarea, button[type=submit]').forEach((el) => (el.disabled = true));
    formAlert.textContent = `การจองนี้มีสถานะ "${STATUS_LABELS[b.status]}" จึงแก้ไขไม่ได้แล้ว หากต้องการเปลี่ยนแปลงกรุณาติดต่อโรงแรม`;
    formAlert.classList.replace('alert-danger', 'alert-secondary');
    formAlert.classList.remove('d-none');
  }
});
['room', 'checkIn', 'checkOut', 'guests', 'rooms'].forEach((k) => f[k].addEventListener('input', updateSummary));
f.checkIn.addEventListener('change', updateSummary);

// ---------- ส่งข้อมูลไป API ----------
function getFormData() {
  const data = {
    room: f.room.value,
    checkIn: f.checkIn.value,
    checkOut: f.checkOut.value,
    guests: Number(f.guests.value),
    rooms: Number(f.rooms.value),
    guestName: f.guestName.value.trim(),
    email: f.email.value.trim(),
    phone: f.phone.value.replace(/[\s-]/g, ''),
    specialRequest: f.specialRequest.value.trim(),
  };
  if (editId && Auth.isAdmin()) data.status = f.status.value; // เปลี่ยนสถานะได้เฉพาะแอดมิน
  return data;
}

function setLoading(loading) {
  document.getElementById('submitBtn').disabled = loading;
  document.getElementById('submitSpinner').classList.toggle('d-none', !loading);
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  formAlert.classList.add('d-none');

  if (!validateForm()) {
    form.querySelector('.is-invalid')?.focus();
    return;
  }

  setLoading(true);
  try {
    if (editId) {
      const updated = await API.put(`/api/bookings/${editId}`, getFormData());
      window.location.href = `bookings.html?updated=${updated._id}`;
    } else {
      const booking = await API.post('/api/bookings', getFormData());
      showSuccess(booking);
    }
  } catch (err) {
    formAlert.textContent = err.message;
    formAlert.classList.remove('d-none');
    formAlert.scrollIntoView({ behavior: 'smooth', block: 'center' });
  } finally {
    setLoading(false);
  }
});

function showSuccess(booking) {
  document.getElementById('successCode').textContent = booking.bookingCode;
  document.getElementById('successDetail').textContent =
    `${booking.room.name} · ${formatDate(booking.checkIn)} – ${formatDate(booking.checkOut)} · ${booking.nights} คืน · ${formatMoney(booking.totalPrice)}`;
  document.getElementById('successLink').href = `bookings.html?updated=${booking._id}`;
  new bootstrap.Modal(document.getElementById('successModal')).show();
}

// ---------- เริ่มต้นหน้า ----------
async function init() {
  try {
    roomTypes = await API.get('/api/rooms');
    f.room.innerHTML =
      '<option value="">— เลือกประเภทห้อง —</option>' +
      roomTypes
        .map((r) => `<option value="${r._id}">${escapeHtml(r.name)} · ${formatMoney(r.price)}/คืน · สูงสุด ${r.maxGuests} ท่าน</option>`)
        .join('');

    if (editId) {
      await loadForEdit();
    } else {
      // โหมดเพิ่ม: เติมค่าจาก URL (มาจากหน้าห้องพัก)
      const today = todayStr();
      f.checkIn.min = today;
      const slugRoom = roomTypes.find((r) => r.slug === params.get('room'));
      if (slugRoom) f.room.value = slugRoom._id;
      f.checkIn.value = params.get('checkIn') && params.get('checkIn') >= today ? params.get('checkIn') : addDays(today, 1);
      f.checkOut.value =
        countNights(f.checkIn.value, params.get('checkOut')) > 0 ? params.get('checkOut') : addDays(f.checkIn.value, 2);
      f.guests.value = params.get('guests') || 2;
      f.rooms.value = params.get('rooms') || 1;

      // เติมข้อมูลผู้เข้าพักจากบัญชีสมาชิกให้อัตโนมัติ (แก้ไขได้ถ้าจองให้คนอื่น)
      const user = Auth.user;
      if (user && user.role !== 'admin') {
        f.guestName.value = user.name;
        f.email.value = user.email;
        f.phone.value = user.phone;
      }
    }
    f.checkOut.min = addDays(f.checkIn.value, 1);
    updateSummary();
  } catch (err) {
    formAlert.textContent = err.message;
    formAlert.classList.remove('d-none');
  }
}

async function loadForEdit() {
  const b = await API.get(`/api/bookings/${editId}`);
  document.title = `แก้ไขการจอง ${b.bookingCode} — Non Nai Dee Beachfront Resort`;
  document.getElementById('pageTitle').textContent = `แก้ไขการจอง ${b.bookingCode}`;
  document.getElementById('crumb').textContent = 'แก้ไขการจอง';
  document.getElementById('submitText').textContent = 'บันทึกการแก้ไข';
  document.getElementById('cancelBtn').href = 'bookings.html';
  document.getElementById('statusGroup').classList.toggle('d-none', !Auth.isAdmin());
  document.querySelector('.breadcrumb-item a').textContent = Auth.isAdmin() ? 'จัดการการจอง' : 'การจองของฉัน';
  document.querySelector('.breadcrumb-item a').href = 'bookings.html';

  f.room.value = b.room?._id || '';
  f.checkIn.value = toInputDate(b.checkIn);
  f.checkOut.value = toInputDate(b.checkOut);
  f.guests.value = b.guests;
  f.rooms.value = b.rooms;
  f.guestName.value = b.guestName;
  f.email.value = b.email;
  f.phone.value = b.phone;
  f.specialRequest.value = b.specialRequest || '';
  f.status.value = b.status;
  document.getElementById('requestCount').textContent = `${f.specialRequest.value.length}/500`;
}

if (PAGE_ALLOWED) init();
