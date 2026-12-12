// หน้าจัดการระบบ (เฉพาะผู้ดูแลระบบ): จัดการห้องพัก (เพิ่ม/แก้ไข/ลบ/เปลี่ยนภาพ) และดูรายชื่อสมาชิก

const roomModal = new bootstrap.Modal(document.getElementById('roomModal'));
const deleteRoomModal = new bootstrap.Modal(document.getElementById('deleteRoomModal'));
const roomForm = document.getElementById('roomForm');
const r = {
  name: document.getElementById('rName'),
  nameTh: document.getElementById('rNameTh'),
  category: document.getElementById('rCategory'),
  view: document.getElementById('rView'),
  tagline: document.getElementById('rTagline'),
  description: document.getElementById('rDescription'),
  price: document.getElementById('rPrice'),
  totalRooms: document.getElementById('rTotalRooms'),
  maxGuests: document.getElementById('rMaxGuests'),
  size: document.getElementById('rSize'),
  bed: document.getElementById('rBed'),
  highlights: document.getElementById('rHighlights'),
  amenities: document.getElementById('rAmenities'),
  image: document.getElementById('rImage'),
};
const preview = document.getElementById('rImagePreview');
const formAlert = document.getElementById('roomFormAlert');

let rooms = [];
let editingRoom = null; // null = เพิ่มห้องใหม่
let deletingRoom = null;
let imageVersion = Date.now(); // ใส่ท้าย URL ภาพ เพื่อให้เห็นภาพใหม่ทันทีหลังอัปโหลด

const imageUrl = (room) => `${room.images?.[0] || `images/rooms/${room.slug}`}?v=${imageVersion}`;

// ---------- โหลดข้อมูล ----------
async function loadAll() {
  try {
    const [roomList, users, bookings] = await Promise.all([
      API.get('/api/rooms'),
      API.get('/api/users'),
      API.get('/api/bookings'),
    ]);
    rooms = roomList;
    renderStats(roomList, users, bookings);
    renderRooms();
    renderMembers(users);
  } catch (err) {
    document.getElementById('roomRows').innerHTML =
      `<tr><td colspan="6" class="text-center text-danger py-5">${escapeHtml(err.message)}</td></tr>`;
  }
}

function renderStats(roomList, users, bookings) {
  const today = todayStr();
  document.getElementById('statTypes').textContent = roomList.length;
  document.getElementById('statUnits').textContent = roomList.reduce((s, room) => s + room.totalRooms, 0);
  document.getElementById('statMembers').textContent = users.filter((u) => u.role === 'member').length;
  document.getElementById('statUpcoming').textContent = bookings.filter(
    (b) => b.status === 'confirmed' && toInputDate(b.checkIn) >= today
  ).length;
}

function renderRooms() {
  const tbody = document.getElementById('roomRows');
  if (!rooms.length) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-5">ยังไม่มีห้องพัก กด "เพิ่มห้องพัก" เพื่อเริ่มต้น</td></tr>`;
    return;
  }
  tbody.innerHTML = rooms
    .map(
      (room) => `
      <tr>
        <td class="ps-3">
          <div class="d-flex align-items-center gap-3">
            <img class="nn-thumb" src="${imageUrl(room)}" alt="">
            <div class="min-w-0">
              <a class="fw-semibold text-reset text-decoration-none" href="room.html?slug=${room.slug}">${escapeHtml(room.name)}</a>
              <div class="small text-muted text-truncate">${escapeHtml(room.tagline || room.nameTh || '')}</div>
            </div>
          </div>
        </td>
        <td class="d-none d-md-table-cell small">${CATEGORY_LABELS[room.category]}<br><span class="text-muted">${VIEW_LABELS[room.view]}</span></td>
        <td class="text-end fw-medium">${formatMoney(room.price)}</td>
        <td class="text-end d-none d-sm-table-cell">${room.totalRooms}</td>
        <td class="text-end d-none d-lg-table-cell">${room.maxGuests}</td>
        <td class="text-end pe-3 text-nowrap">
          <button class="btn btn-sm btn-light-line" data-edit="${room._id}" title="แก้ไข"><i class="bi bi-pencil"></i><span class="d-none d-xl-inline ms-1">แก้ไข</span></button>
          <button class="btn btn-sm btn-light-line text-danger" data-delete="${room._id}" title="ลบ"><i class="bi bi-trash"></i></button>
        </td>
      </tr>`
    )
    .join('');
}

function renderMembers(users) {
  document.getElementById('memberRows').innerHTML = users
    .map(
      (u) => `
      <tr>
        <td class="ps-3"><div class="fw-medium">${escapeHtml(u.name)}</div><div class="small text-muted text-break">${escapeHtml(u.email)}</div></td>
        <td class="d-none d-md-table-cell">${escapeHtml(u.phone)}</td>
        <td><span class="nn-role ${u.role}">${u.role === 'admin' ? 'ผู้ดูแลระบบ' : 'สมาชิก'}</span></td>
        <td class="text-end d-none d-sm-table-cell">${u.bookingCount}</td>
        <td class="text-end pe-3 d-none d-lg-table-cell small text-muted">${formatDate(u.createdAt)}</td>
      </tr>`
    )
    .join('');
}

// ---------- ฟอร์มห้องพัก ----------
function openRoomForm(room = null) {
  editingRoom = room;
  roomForm.reset();
  roomForm.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
  formAlert.classList.add('d-none');
  document.getElementById('roomModalTitle').textContent = room ? `แก้ไข ${room.name}` : 'เพิ่มห้องพัก';

  const slugNote = document.getElementById('rSlugNote');
  slugNote.classList.toggle('d-none', !room);
  if (room) slugNote.textContent = `ลิงก์ของห้องนี้คงเดิม: room.html?slug=${room.slug}`;

  if (room) {
    for (const key of ['name', 'nameTh', 'category', 'view', 'tagline', 'description', 'price', 'totalRooms', 'maxGuests', 'size', 'bed']) {
      r[key].value = room[key] ?? '';
    }
    r.highlights.value = (room.highlights || []).join('\n');
    r.amenities.value = (room.amenities || []).join('\n');
    preview.src = imageUrl(room);
  } else {
    preview.src = 'images/room-placeholder.svg';
  }
  roomModal.show();
}

// แสดงตัวอย่างภาพที่เลือก
r.image.addEventListener('change', () => {
  const file = r.image.files[0];
  r.image.classList.remove('is-invalid');
  if (file) preview.src = URL.createObjectURL(file);
});

function setValid(input, ok) {
  input.classList.toggle('is-invalid', !ok);
  return ok;
}

function validateRoomForm() {
  const num = (input) => Number(input.value);
  const file = r.image.files[0];
  return [
    setValid(r.name, /[a-z0-9]/i.test(r.name.value)),
    setValid(r.price, r.price.value !== '' && num(r.price) >= 0),
    setValid(r.totalRooms, r.totalRooms.value !== '' && Number.isInteger(num(r.totalRooms)) && num(r.totalRooms) >= 0),
    setValid(r.maxGuests, Number.isInteger(num(r.maxGuests)) && num(r.maxGuests) >= 1),
    setValid(r.size, num(r.size) >= 1),
    setValid(r.bed, r.bed.value.trim().length > 0),
    setValid(r.image, !file || (/^image\/(jpeg|png|webp)$/.test(file.type) && file.size <= 10 * 1024 * 1024)),
  ].every(Boolean);
}

// ย่อภาพให้กว้างไม่เกิน 1600px แล้วแปลงเป็น JPEG (data URL) ก่อนส่งไปเซิร์ฟเวอร์
async function resizeImage(file, maxWidth = 1600) {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.src = url;
  await img.decode();
  const scale = Math.min(1, maxWidth / img.naturalWidth);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.naturalWidth * scale);
  canvas.height = Math.round(img.naturalHeight * scale);
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  URL.revokeObjectURL(url);
  return canvas.toDataURL('image/jpeg', 0.85);
}

function setSaving(saving) {
  document.getElementById('roomSaveBtn').disabled = saving;
  document.getElementById('roomSaveSpinner').classList.toggle('d-none', !saving);
}

roomForm.addEventListener('input', (e) => {
  if (e.target.classList.contains('is-invalid')) validateRoomForm();
});

roomForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  formAlert.classList.add('d-none');
  if (!validateRoomForm()) {
    roomForm.querySelector('.is-invalid')?.focus();
    return;
  }

  const data = {
    name: r.name.value.trim(),
    nameTh: r.nameTh.value.trim(),
    category: r.category.value,
    view: r.view.value,
    tagline: r.tagline.value.trim(),
    description: r.description.value.trim(),
    price: Number(r.price.value),
    totalRooms: Number(r.totalRooms.value),
    maxGuests: Number(r.maxGuests.value),
    size: Number(r.size.value),
    bed: r.bed.value.trim(),
    highlights: r.highlights.value,
    amenities: r.amenities.value,
  };

  setSaving(true);
  try {
    const saved = editingRoom
      ? await API.put(`/api/rooms/${editingRoom._id}`, data)
      : await API.post('/api/rooms', data);

    const file = r.image.files[0];
    if (file) {
      await API.put(`/api/rooms/${saved._id}/image`, { image: await resizeImage(file) });
      imageVersion = Date.now();
    }

    roomModal.hide();
    showToast(editingRoom ? `บันทึกการแก้ไข ${saved.name} แล้ว` : `เพิ่มห้อง ${saved.name} แล้ว`);
    loadAll();
  } catch (err) {
    formAlert.textContent = err.message;
    formAlert.classList.remove('d-none');
    formAlert.scrollIntoView({ block: 'nearest' });
  } finally {
    setSaving(false);
  }
});

// ---------- ปุ่มต่าง ๆ ----------
document.getElementById('addRoomBtn').addEventListener('click', () => openRoomForm());

document.getElementById('roomRows').addEventListener('click', (e) => {
  const editBtn = e.target.closest('[data-edit]');
  const deleteBtn = e.target.closest('[data-delete]');
  if (editBtn) openRoomForm(rooms.find((room) => room._id === editBtn.dataset.edit));
  if (deleteBtn) {
    deletingRoom = rooms.find((room) => room._id === deleteBtn.dataset.delete);
    document.getElementById('deleteRoomName').textContent = deletingRoom.name;
    deleteRoomModal.show();
  }
});

document.getElementById('confirmDeleteRoom').addEventListener('click', async () => {
  try {
    const res = await API.delete(`/api/rooms/${deletingRoom._id}`);
    showToast(res.message);
    loadAll();
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    deleteRoomModal.hide();
  }
});

// มีการจองใหม่ → อัปเดตสถิติ
window.addEventListener('nnd:notifications', loadAll);

if (PAGE_ALLOWED) loadAll();
