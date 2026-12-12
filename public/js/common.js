// ฟังก์ชันที่ใช้ร่วมกันทุกหน้า

// ---------- สมาชิก / การเข้าสู่ระบบ ----------
// เก็บ token และข้อมูลผู้ใช้ไว้ใน localStorage ของเบราว์เซอร์
const Auth = {
  get token() {
    try { return localStorage.getItem('nnd_token'); } catch { return null; }
  },
  get user() {
    try { return JSON.parse(localStorage.getItem('nnd_user')); } catch { return null; }
  },
  save(token, user) {
    try {
      localStorage.setItem('nnd_token', token);
      localStorage.setItem('nnd_user', JSON.stringify(user));
    } catch { /* เบราว์เซอร์ไม่อนุญาตให้เก็บข้อมูล */ }
  },
  clear() {
    try {
      localStorage.removeItem('nnd_token');
      localStorage.removeItem('nnd_user');
    } catch { /* ไม่เป็นไร */ }
  },
  isAdmin() {
    return this.user?.role === 'admin';
  },
  async logout() {
    try { await API.post('/api/auth/logout'); } catch { /* session อาจหมดอายุแล้ว */ }
    this.clear();
    window.location.href = 'index.html';
  },
  // ส่งไปหน้า login แล้วกลับมาหน้าเดิมหลัง login สำเร็จ
  goToLogin() {
    const next = window.location.pathname.split('/').pop() + window.location.search;
    window.location.href = `login.html?next=${encodeURIComponent(next || 'index.html')}`;
  },
};

// ---------- เรียก REST API ----------
const API = {
  async request(url, options = {}) {
    const headers = { 'Content-Type': 'application/json' };
    if (Auth.token) headers.Authorization = `Bearer ${Auth.token}`; // ส่ง token ไปกับทุก request
    const res = await fetch(url, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && Auth.token) {
      // token หมดอายุหรือถูก logout ไปแล้ว
      Auth.clear();
      if (document.body.dataset.auth) Auth.goToLogin();
    }
    if (!res.ok) {
      const error = new Error(data.message || 'เกิดข้อผิดพลาด กรุณาลองใหม่');
      error.details = data.errors || [];
      error.status = res.status;
      throw error;
    }
    return data;
  },
  get: (url) => API.request(url),
  post: (url, body) => API.request(url, { method: 'POST', body: JSON.stringify(body) }),
  put: (url, body) => API.request(url, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (url) => API.request(url, { method: 'DELETE' }),
};

// ---------- จัดรูปแบบข้อมูล ----------
const DAY_MS = 24 * 60 * 60 * 1000;

function formatMoney(n) {
  return '฿' + Number(n || 0).toLocaleString('th-TH');
}

function formatDate(value, withWeekday = false) {
  const options = { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' };
  if (withWeekday) options.weekday = 'short';
  return new Date(value).toLocaleDateString('th-TH', options);
}

// Date/ISO string -> "YYYY-MM-DD" สำหรับ <input type="date">
function toInputDate(value) {
  return new Date(value).toISOString().slice(0, 10);
}

// วันที่วันนี้ตามเวลาไทย ในรูปแบบ "YYYY-MM-DD"
function todayStr() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Bangkok' });
}

function addDays(dateStr, days) {
  const d = new Date(dateStr + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function countNights(checkIn, checkOut) {
  if (!checkIn || !checkOut) return 0;
  return Math.round((new Date(checkOut) - new Date(checkIn)) / DAY_MS);
}

function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const VIEW_LABELS = { garden: 'วิวสวน', pool: 'วิวสระว่ายน้ำ', sea: 'วิวทะเล', beachfront: 'ติดชายหาด' };
const CATEGORY_LABELS = { room: 'ห้องพัก', suite: 'สวีท', villa: 'วิลล่า' };
const STATUS_LABELS = {
  confirmed: 'ยืนยันแล้ว',
  'checked-in': 'เช็คอินแล้ว',
  completed: 'เข้าพักเสร็จสิ้น',
  cancelled: 'ยกเลิกแล้ว',
};

// ---------- Toast แจ้งเตือน ----------
function showToast(message, type = 'success') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container position-fixed bottom-0 end-0 p-3';
    document.body.appendChild(container);
  }
  const icon = type === 'success' ? 'bi-check-circle-fill text-success' : 'bi-exclamation-circle-fill text-danger';
  const el = document.createElement('div');
  el.className = 'toast align-items-center border-0 shadow';
  el.setAttribute('role', 'alert');
  el.innerHTML = `
    <div class="d-flex">
      <div class="toast-body d-flex gap-2 align-items-start">
        <i class="bi ${icon}"></i><span>${escapeHtml(message)}</span>
      </div>
      <button type="button" class="btn-close me-2 m-auto" data-bs-dismiss="toast"></button>
    </div>`;
  container.appendChild(el);
  const toast = new bootstrap.Toast(el, { delay: 3500 });
  toast.show();
  el.addEventListener('hidden.bs.toast', () => el.remove());
}

// ---------- ข้อมูลโรงแรม ----------
const HOTEL = {
  name: 'Non Nai Dee Beachfront Resort',
  address: 'หาดอ่าวนาง ต.อ่าวนาง อ.เมืองกระบี่ จ.กระบี่ 81180',
  phone: '075 000 000',
  phoneLink: '+6675000000',
  email: 'stay@nonnaidee.com',
  line: '@nonnaidee',
};

const NAV_LINKS = [
  { href: 'rooms.html', label: 'ห้องพัก', page: 'rooms' },
  { href: 'dining.html', label: 'ห้องอาหาร', page: 'dining' },
  { href: 'spa.html', label: 'สปา', page: 'spa' },
  { href: 'experiences.html', label: 'กิจกรรม', page: 'experiences' },
  { href: 'contact.html', label: 'ติดต่อเรา', page: 'contact' },
];

// ---------- Navbar และ Footer (ใช้ร่วมกันทุกหน้า) ----------
// แต่ละหน้ามีแค่ <div id="siteHeader"> และ <div id="siteFooter"> แล้วฟังก์ชันนี้สร้างเนื้อหาให้
// ใส่ <body data-page="rooms"> เพื่อให้เมนูของหน้านั้นแสดงเป็นเมนูที่เลือกอยู่
function renderLayout() {
  const page = document.body.dataset.page || '';
  const brand = (extra = '') => `
    <a class="nn-brand ${extra}" href="index.html" aria-label="${HOTEL.name} หน้าแรก">
      <span class="name">NON NAI DEE</span>
      <span class="place">BEACHFRONT RESORT</span>
    </a>`;

  const header = document.getElementById('siteHeader');
  if (header) {
    header.outerHTML = `
    <nav class="navbar navbar-expand-lg nn-navbar sticky-top py-3">
      <div class="container">
        ${brand()}
        <div class="d-flex align-items-center gap-1 ms-auto ms-lg-2 order-lg-last">
          <!-- กระดิ่งแจ้งเตือน (แสดงเมื่อเข้าสู่ระบบ) -->
          <div class="dropdown d-none" id="navBell">
            <button class="nn-bell" type="button" data-bs-toggle="dropdown" data-bs-display="static" data-bs-auto-close="outside" aria-expanded="false" aria-label="การแจ้งเตือน">
              <i class="bi bi-bell"></i><span class="nn-bell-badge d-none" id="bellBadge"></span>
            </button>
            <div class="dropdown-menu dropdown-menu-end nn-notify-menu shadow p-0">
              <div class="d-flex justify-content-between align-items-center px-3 py-2 border-bottom">
                <strong class="small">การแจ้งเตือน</strong>
                <button class="btn btn-link btn-sm p-0 text-decoration-none" type="button" id="readAllBtn">อ่านทั้งหมด</button>
              </div>
              <div class="nn-notify-list" id="notifyList"></div>
            </div>
          </div>
          <button class="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav" aria-controls="mainNav" aria-expanded="false" aria-label="เมนู">
            <span class="navbar-toggler-icon"></span>
          </button>
        </div>
        <div class="collapse navbar-collapse" id="mainNav">
          <ul class="navbar-nav ms-auto align-items-lg-center gap-lg-1 mt-3 mt-lg-0">
            ${NAV_LINKS.map(
              (l) => `<li class="nav-item"><a class="nav-link ${l.page === page ? 'active' : ''}" ${l.page === page ? 'aria-current="page"' : ''} href="${l.href}">${l.label}</a></li>`
            ).join('')}
            <li class="nav-item" id="navAuth"></li>
            <li class="nav-item ms-lg-2 mt-2 mt-lg-0"><a class="btn btn-primary" href="rooms.html">จองห้องพัก</a></li>
          </ul>
        </div>
      </div>
    </nav>`;
  }

  const footer = document.getElementById('siteFooter');
  if (footer) {
    footer.outerHTML = `
    <footer class="nn-footer ${footer.className}">
      <div class="container">
        <div class="row g-4">
          <div class="col-12 col-lg-4">
            ${brand('mb-3')}
            <p class="small mb-0" style="max-width:320px">รีสอร์ทริมหาดอ่าวนาง ที่ออกแบบมาเพื่อการพักผ่อนอย่างเรียบง่าย ท่ามกลางทะเลอันดามันและเกาะหินปูน</p>
          </div>
          <div class="col-6 col-md-4 col-lg-2">
            <h6 class="text-white mb-3">รีสอร์ท</h6>
            <ul class="list-unstyled small d-grid gap-2">
              ${NAV_LINKS.slice(0, 4).map((l) => `<li><a href="${l.href}">${l.label}</a></li>`).join('')}
            </ul>
          </div>
          <div class="col-6 col-md-4 col-lg-2">
            <h6 class="text-white mb-3">สำหรับแขก</h6>
            <ul class="list-unstyled small d-grid gap-2">
              <li><a href="bookings.html">การจองของฉัน</a></li>
              <li><a href="register.html">สมัครสมาชิก</a></li>
              <li><a href="contact.html#faq">คำถามที่พบบ่อย</a></li>
              <li><a href="contact.html">ติดต่อเรา</a></li>
            </ul>
          </div>
          <div class="col-12 col-md-4 col-lg-4">
            <h6 class="text-white mb-3">ติดต่อ</h6>
            <ul class="list-unstyled small d-grid gap-2 mb-0">
              <li><i class="bi bi-geo-alt me-2"></i>${HOTEL.address}</li>
              <li><i class="bi bi-telephone me-2"></i><a href="tel:${HOTEL.phoneLink}">${HOTEL.phone}</a></li>
              <li><i class="bi bi-envelope me-2"></i><a href="mailto:${HOTEL.email}">${HOTEL.email}</a></li>
              <li><i class="bi bi-chat-dots me-2"></i>LINE ${HOTEL.line}</li>
            </ul>
          </div>
        </div>
        <hr class="border-secondary my-4">
        <div class="d-flex flex-wrap justify-content-between gap-2 small">
          <span>© ${new Date().getFullYear() + 543} ${HOTEL.name} · Mini Project Full Stack Web Development</span>
          <span>เช็คอิน 14:00 · เช็คเอาท์ 12:00</span>
        </div>
      </div>
    </footer>`;
  }
}
renderLayout();

// ---------- เมนูสมาชิกบน Navbar ----------
// ทุกหน้ามี <li id="navAuth"> ใน navbar แล้วฟังก์ชันนี้เติมเมนูตามสถานะการเข้าสู่ระบบ
function renderNavAuth() {
  const slot = document.getElementById('navAuth');
  if (!slot) return;
  const user = Auth.user;

  if (!user) {
    slot.className = 'nav-item';
    slot.innerHTML = `<a class="nav-link" href="login.html"><i class="bi bi-person me-1"></i>เข้าสู่ระบบ</a>`;
    return;
  }

  const admin = user.role === 'admin';
  slot.className = 'nav-item dropdown';
  slot.innerHTML = `
    <a class="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
      <i class="bi ${admin ? 'bi-shield-lock' : 'bi-person-circle'} me-1"></i>${escapeHtml(user.name.split(' ')[0])}
    </a>
    <ul class="dropdown-menu dropdown-menu-end shadow-sm">
      <li><span class="dropdown-item-text small text-muted">${escapeHtml(user.email)}</span></li>
      <li><hr class="dropdown-divider"></li>
      ${admin ? '<li><a class="dropdown-item" href="admin.html"><i class="bi bi-sliders me-2"></i>จัดการห้องพักและสมาชิก</a></li>' : ''}
      <li><a class="dropdown-item" href="bookings.html"><i class="bi bi-calendar-check me-2"></i>${admin ? 'จัดการการจอง' : 'การจองของฉัน'}</a></li>
      <li><hr class="dropdown-divider"></li>
      <li><button class="dropdown-item" type="button" data-logout><i class="bi bi-box-arrow-right me-2"></i>ออกจากระบบ</button></li>
    </ul>`;
  slot.querySelector('[data-logout]').addEventListener('click', () => Auth.logout());
}

// ---------- ป้องกันหน้าที่ต้องเข้าสู่ระบบ ----------
// หน้าไหนต้อง login ให้ใส่ <body data-auth="member"> หรือ <body data-auth="admin">
function guardPage() {
  const need = document.body.dataset.auth;
  if (!need) return true;
  if (!Auth.token) {
    Auth.goToLogin();
    return false;
  }
  if (need === 'admin' && !Auth.isAdmin()) {
    window.location.href = 'index.html';
    return false;
  }
  return true;
}
const PAGE_ALLOWED = guardPage();

renderNavAuth();

// ตรวจว่า token ยังใช้ได้ และอัปเดตข้อมูลผู้ใช้ล่าสุด
if (Auth.token) {
  API.get('/api/auth/me')
    .then((user) => {
      Auth.save(Auth.token, user);
      renderNavAuth();
    })
    .catch(() => {
      renderNavAuth();
      if (!Auth.token) document.getElementById('navBell')?.classList.add('d-none'); // token หมดอายุ → ซ่อนกระดิ่ง
    });
}

// ---------- การแจ้งเตือน (กระดิ่ง + เด้งขึ้น) ----------
// หน้าเว็บถาม /api/notifications ทุก 10 วินาที ถ้ามีการแจ้งเตือนใหม่ที่ยังไม่เคยเด้ง จะเด้งขึ้นมุมขวาบน
// และส่ง event "nnd:notifications" ให้หน้าที่เปิดอยู่ (เช่น รายการจอง) โหลดข้อมูลใหม่
const NOTIFY_POLL_MS = 10000;
const NOTIFY_ICONS = {
  'booking-new': 'bi-calendar-plus',
  'booking-updated': 'bi-pencil-square',
  'booking-status': 'bi-arrow-repeat',
  'booking-cancelled': 'bi-x-circle',
  'booking-deleted': 'bi-x-circle',
};
const Notify = { items: [], unread: 0, loaded: false };

// เก็บ id ที่เด้งไปแล้วในรอบการใช้งานนี้ จะได้ไม่เด้งซ้ำทุก 10 วินาที
const poppedIds = (() => {
  try { return new Set(JSON.parse(sessionStorage.getItem('nnd_popped') || '[]')); } catch { return new Set(); }
})();
function savePopped() {
  try { sessionStorage.setItem('nnd_popped', JSON.stringify([...poppedIds].slice(-100))); } catch { /* ไม่เป็นไร */ }
}

function timeAgo(date) {
  const sec = (Date.now() - new Date(date).getTime()) / 1000;
  if (sec < 60) return 'เมื่อสักครู่';
  if (sec < 3600) return `${Math.floor(sec / 60)} นาทีที่แล้ว`;
  if (sec < 86400) return `${Math.floor(sec / 3600)} ชั่วโมงที่แล้ว`;
  return new Date(date).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' });
}

const notifyLink = (n) => (n.booking ? `bookings.html?updated=${n.booking}` : 'bookings.html');
const isAlert = (n) => n.type === 'booking-cancelled' || n.type === 'booking-deleted';

// ทำเครื่องหมายว่าอ่านแล้ว (keepalive = ส่งต่อได้แม้กำลังเปลี่ยนหน้า)
function markNotificationRead(id) {
  const n = Notify.items.find((item) => item._id === id);
  if (n && !n.read) {
    n.read = true;
    Notify.unread = Math.max(Notify.unread - 1, 0);
    renderBell();
  }
  fetch(`/api/notifications/${id}/read`, {
    method: 'PUT',
    keepalive: true,
    headers: { Authorization: `Bearer ${Auth.token}` },
  }).catch(() => {});
}

function renderBell() {
  const bell = document.getElementById('navBell');
  if (!bell) return;
  bell.classList.toggle('d-none', !Auth.user);

  const badge = document.getElementById('bellBadge');
  badge.textContent = Notify.unread > 9 ? '9+' : Notify.unread;
  badge.classList.toggle('d-none', Notify.unread === 0);

  document.getElementById('notifyList').innerHTML = Notify.items.length
    ? Notify.items
        .map(
          (n) => `
          <a class="nn-notify-item ${n.read ? '' : 'unread'}" href="${notifyLink(n)}" data-notify-id="${n._id}">
            <i class="bi ${NOTIFY_ICONS[n.type] || 'bi-bell'} ${isAlert(n) ? 'text-danger' : ''}"></i>
            <div class="min-w-0">
              <div class="title">${escapeHtml(n.title)}</div>
              <div class="msg">${escapeHtml(n.message)}</div>
              <div class="time">${timeAgo(n.createdAt)}</div>
            </div>
          </a>`
        )
        .join('')
    : '<p class="text-muted small text-center py-4 mb-0">ยังไม่มีการแจ้งเตือน</p>';
}

// การแจ้งเตือนแบบเด้งขึ้นมุมขวาบน
function showNotifyPopup(n) {
  let stack = document.querySelector('.nn-notify-stack');
  if (!stack) {
    stack = document.createElement('div');
    stack.className = 'nn-notify-stack';
    stack.setAttribute('aria-live', 'polite');
    document.body.appendChild(stack);
  }
  const el = document.createElement('div');
  el.className = 'toast nn-notify-popup border-0 shadow';
  el.setAttribute('role', 'status');
  el.innerHTML = `
    <div class="d-flex gap-3 p-3">
      <span class="nn-notify-icon ${isAlert(n) ? 'alert' : ''}"><i class="bi ${NOTIFY_ICONS[n.type] || 'bi-bell'}"></i></span>
      <div class="flex-grow-1 min-w-0">
        <div class="d-flex justify-content-between align-items-start gap-2">
          <strong class="small">${escapeHtml(n.title)}</strong>
          <button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="ปิด" style="font-size:.6rem"></button>
        </div>
        <div class="small text-muted mt-1">${escapeHtml(n.message)}</div>
        <a class="small fw-medium d-inline-block mt-2" href="${notifyLink(n)}" data-notify-id="${n._id}">ดูการจอง <i class="bi bi-arrow-right"></i></a>
      </div>
    </div>`;
  stack.appendChild(el);
  const toast = new bootstrap.Toast(el, { delay: 8000 });
  toast.show();
  el.addEventListener('hidden.bs.toast', () => el.remove());
}

async function pollNotifications() {
  if (!Auth.token || document.hidden) return;
  try {
    const { unread, notifications } = await API.get('/api/notifications');
    Notify.unread = unread;
    Notify.items = notifications;

    const fresh = notifications.filter((n) => !n.read && !poppedIds.has(n._id));
    if (fresh.length) {
      fresh.slice(0, 3).reverse().forEach(showNotifyPopup); // เด้งสูงสุด 3 รายการพร้อมกัน
      if (fresh.length > 3) {
        showNotifyPopup({ type: 'booking-updated', title: `และอีก ${fresh.length - 3} รายการ`, message: 'กดที่กระดิ่งด้านบนเพื่อดูทั้งหมด' });
      }
      fresh.forEach((n) => poppedIds.add(n._id));
      savePopped();
      // แจ้งหน้าที่เปิดอยู่ให้โหลดข้อมูลใหม่ (ไม่ต้องทำตอนโหลดหน้าครั้งแรก)
      if (Notify.loaded) window.dispatchEvent(new CustomEvent('nnd:notifications', { detail: fresh }));
    }
    Notify.loaded = true;
    renderBell();
  } catch {
    /* ลองใหม่รอบถัดไป */
  }
}

// คลิกการแจ้งเตือน (ในกระดิ่งหรือที่เด้งขึ้น) = อ่านแล้ว
document.addEventListener('click', (e) => {
  const link = e.target.closest('[data-notify-id]');
  if (link && link.dataset.notifyId !== 'undefined') markNotificationRead(link.dataset.notifyId);
});

document.getElementById('readAllBtn')?.addEventListener('click', async () => {
  try {
    await API.put('/api/notifications/read-all');
    Notify.items.forEach((n) => (n.read = true));
    Notify.unread = 0;
    renderBell();
  } catch (err) {
    showToast(err.message, 'error');
  }
});

// เปิดกระดิ่งแล้วดึงข้อมูลล่าสุดทันที
document.getElementById('navBell')?.addEventListener('show.bs.dropdown', pollNotifications);

if (Auth.token) {
  renderBell();
  pollNotifications();
  setInterval(pollNotifications, NOTIFY_POLL_MS);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) pollNotifications();
  });
}

// ใส่ปีปัจจุบันใน footer
document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear() + 543));
