// หน้ารายการจอง: ดู (GET) / ค้นหา / ยกเลิก (PUT) / ลบ (DELETE)
// สมาชิก = "การจองของฉัน" (เห็นเฉพาะของตัวเอง แก้ไขและยกเลิกได้)
// ผู้ดูแลระบบ = "จัดการการจอง" (เห็นทุกการจอง มีสถิติ และลบได้)

const listEl = document.getElementById('bookingList');
const searchInput = document.getElementById('searchInput');
const statusFilter = document.getElementById('statusFilter');
const deleteModal = new bootstrap.Modal(document.getElementById('deleteModal'));
const highlightId = new URLSearchParams(window.location.search).get('updated');
const admin = Auth.isAdmin();
let bookings = [];
let deletingId = null;

// ---------- ปรับหน้าตามบทบาท ----------
if (admin) {
  document.title = 'จัดการการจอง — Non Nai Dee Beachfront Resort';
  document.getElementById('pageTitle').textContent = 'จัดการการจอง';
  document.getElementById('addText').textContent = 'เพิ่มการจอง';
  document.getElementById('statsRow').classList.remove('d-none');
} else {
  searchInput.placeholder = 'ค้นหาด้วยชื่อผู้เข้าพักหรือรหัสการจอง';
}

async function loadBookings() {
  try {
    const q = new URLSearchParams();
    if (searchInput.value.trim()) q.set('q', searchInput.value.trim());
    if (statusFilter.value) q.set('status', statusFilter.value);
    bookings = await API.get(`/api/bookings?${q}`);
    renderList();
  } catch (err) {
    listEl.innerHTML = `<div class="col-12"><div class="alert alert-warning">${escapeHtml(err.message)}</div></div>`;
  }
}

function renderStats(all) {
  const today = todayStr();
  const active = all.filter((b) => b.status !== 'cancelled');
  document.getElementById('statTotal').textContent = all.length;
  document.getElementById('statUpcoming').textContent = active.filter((b) => toInputDate(b.checkIn) >= today && b.status === 'confirmed').length;
  document.getElementById('statCancelled').textContent = all.length - active.length;
  document.getElementById('statRevenue').textContent = formatMoney(active.reduce((s, b) => s + b.totalPrice, 0));
}

function renderList() {
  if (!bookings.length) {
    const filtered = searchInput.value.trim() || statusFilter.value;
    listEl.innerHTML = `
      <div class="col-12">
        <div class="nn-panel text-center py-5">
          <i class="bi bi-calendar-x fs-2 text-muted"></i>
          <p class="text-muted mt-2 mb-3">${filtered ? 'ไม่พบการจองที่ตรงกับเงื่อนไข' : 'ยังไม่มีการจอง'}</p>
          <a href="rooms.html" class="btn btn-primary">เลือกห้องพัก</a>
        </div>
      </div>`;
    return;
  }

  listEl.innerHTML = bookings
    .map((b) => {
      const room = b.room || { name: 'ห้องที่ถูกลบ', images: ['images/room-placeholder.svg'] };
      const cancelled = b.status === 'cancelled';
      const editable = admin || b.status === 'confirmed'; // สมาชิกแก้ไขได้เฉพาะการจองที่ยังยืนยันอยู่
      const bookedBy = admin
        ? `<div class="d-flex justify-content-between mb-1"><span class="text-muted">จองโดย</span><span class="text-end">${b.user ? escapeHtml(b.user.name) : 'ติดต่อโรงแรมโดยตรง'}</span></div>`
        : '';
      return `
      <div class="col-12 col-md-6 col-xl-4">
        <article class="nn-card h-100 d-flex flex-column ${b._id === highlightId ? 'nn-highlight' : ''}" id="b-${b._id}">
          <div class="d-flex gap-3 p-3 border-bottom">
            <img src="${room.images[0]}" alt="" style="width:84px;height:84px;object-fit:cover;border-radius:10px;background:var(--nn-sand)">
            <div class="flex-grow-1 min-w-0">
              <div class="d-flex justify-content-between align-items-start gap-2">
                <span class="nn-booking-code text-muted">${b.bookingCode}</span>
                <span class="nn-status ${b.status}">${STATUS_LABELS[b.status]}</span>
              </div>
              <h2 class="h6 fw-semibold mt-1 mb-0">${escapeHtml(room.name)}</h2>
              <p class="small text-muted mb-0">${b.rooms} ห้อง · ${b.guests} ท่าน · ${b.nights} คืน</p>
            </div>
          </div>
          <div class="p-3 flex-grow-1 small">
            <div class="d-flex justify-content-between mb-1"><span class="text-muted">ผู้เข้าพัก</span><span class="fw-medium text-end">${escapeHtml(b.guestName)}</span></div>
            <div class="d-flex justify-content-between mb-1"><span class="text-muted">วันที่</span><span>${formatDate(b.checkIn)} – ${formatDate(b.checkOut)}</span></div>
            <div class="d-flex justify-content-between mb-1"><span class="text-muted">ติดต่อ</span><span class="text-end text-break">${escapeHtml(b.phone)}<br>${escapeHtml(b.email)}</span></div>
            ${bookedBy}
            ${b.specialRequest ? `<div class="mt-2 p-2 rounded-3 bg-sand"><i class="bi bi-chat-left-text me-1 text-muted"></i>${escapeHtml(b.specialRequest)}</div>` : ''}
          </div>
          <div class="p-3 border-top d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div class="fw-semibold fs-5 ${cancelled ? 'text-decoration-line-through text-muted' : ''}">${formatMoney(b.totalPrice)}</div>
            <div class="d-flex gap-1">
              ${editable ? `<a href="booking.html?id=${b._id}" class="btn btn-sm btn-light-line" title="แก้ไข"><i class="bi bi-pencil"></i> แก้ไข</a>` : ''}
              ${editable && !cancelled ? `<button class="btn btn-sm btn-light-line" data-action="cancel" data-id="${b._id}" title="ยกเลิกการจอง"><i class="bi bi-x-circle"></i>${admin ? '' : ' ยกเลิก'}</button>` : ''}
              ${admin ? `<button class="btn btn-sm btn-light-line text-danger" data-action="delete" data-id="${b._id}" title="ลบ"><i class="bi bi-trash"></i></button>` : ''}
            </div>
          </div>
        </article>
      </div>`;
    })
    .join('');
}

// ปุ่มยกเลิก / ลบ (ใช้ event delegation)
listEl.addEventListener('click', async (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const booking = bookings.find((b) => b._id === btn.dataset.id);

  if (btn.dataset.action === 'cancel') {
    if (!confirm(`ยืนยันยกเลิกการจอง ${booking.bookingCode}?`)) return;
    try {
      await API.put(`/api/bookings/${booking._id}`, { status: 'cancelled' });
      showToast(`ยกเลิกการจอง ${booking.bookingCode} แล้ว`);
      loadBookings();
      refreshStats();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  if (btn.dataset.action === 'delete') {
    deletingId = booking._id;
    document.getElementById('deleteCode').textContent = booking.bookingCode;
    document.getElementById('deleteName').textContent = booking.guestName;
    deleteModal.show();
  }
});

document.getElementById('confirmDelete').addEventListener('click', async () => {
  try {
    const res = await API.delete(`/api/bookings/${deletingId}`);
    deleteModal.hide();
    showToast(res.message);
    loadBookings();
    refreshStats();
  } catch (err) {
    showToast(err.message, 'error');
  }
});

// สถิติคิดจากการจองทั้งหมดเสมอ ไม่ขึ้นกับตัวกรอง (เฉพาะแอดมิน)
async function refreshStats() {
  if (admin) renderStats(await API.get('/api/bookings'));
}

// ค้นหาแบบหน่วงเวลาเล็กน้อยระหว่างพิมพ์
let searchTimer;
searchInput.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(loadBookings, 300);
});
statusFilter.addEventListener('change', loadBookings);

// มีการแจ้งเตือนใหม่ (เช่น ลูกค้าจองเพิ่ม หรือโรงแรมเปลี่ยนสถานะ) → โหลดรายการใหม่ทันที
window.addEventListener('nnd:notifications', () => {
  loadBookings();
  refreshStats();
});

if (PAGE_ALLOWED) {
  if (highlightId) showToast('บันทึกการจองเรียบร้อยแล้ว');
  refreshStats();
  loadBookings();
}
