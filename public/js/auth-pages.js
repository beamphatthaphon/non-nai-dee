// หน้าเข้าสู่ระบบ (login.html) และสมัครสมาชิก (register.html)

const params = new URLSearchParams(window.location.search);
const formAlert = document.getElementById('formAlert');
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^0\d{8,9}$/;

// หลังเข้าสู่ระบบ: กลับไปหน้าที่ตั้งใจจะไป (เฉพาะหน้าในเว็บนี้เท่านั้น)
function nextPage(user) {
  const next = params.get('next') || '';
  if (/^[a-z-]+\.html(\?[^#]*)?$/.test(next) && !next.startsWith('login') && !next.startsWith('register')) return next;
  return user.role === 'admin' ? 'admin.html' : 'index.html';
}

// ถ้า login อยู่แล้ว ไม่ต้องอยู่หน้านี้
if (Auth.token && Auth.user) window.location.replace(nextPage(Auth.user));

// ส่งต่อ ?next= ไปยังลิงก์สลับหน้า login/register
document.getElementById('switchLink').href += window.location.search;

// ปุ่มแสดง/ซ่อนรหัสผ่าน
document.querySelectorAll('[data-toggle-password]').forEach((btn) =>
  btn.addEventListener('click', () => {
    const input = document.getElementById(btn.dataset.togglePassword);
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    btn.innerHTML = `<i class="bi ${show ? 'bi-eye-slash' : 'bi-eye'}"></i>`;
  })
);

function setValid(input, ok) {
  input.classList.toggle('is-invalid', !ok);
  return ok;
}

function showError(message) {
  formAlert.textContent = message;
  formAlert.classList.remove('d-none');
}

function setLoading(loading) {
  document.getElementById('submitBtn').disabled = loading;
  document.getElementById('submitSpinner').classList.toggle('d-none', !loading);
}

async function submitAuth(url, body) {
  formAlert.classList.add('d-none');
  setLoading(true);
  try {
    const { token, user } = await API.post(url, body);
    Auth.save(token, user);
    window.location.href = nextPage(user);
  } catch (err) {
    showError(err.message);
  } finally {
    setLoading(false);
  }
}

// ---------- เข้าสู่ระบบ ----------
const loginForm = document.getElementById('loginForm');
if (loginForm) {
  const email = document.getElementById('email');
  const password = document.getElementById('password');
  if (params.get('next')) showError('กรุณาเข้าสู่ระบบก่อนดำเนินการต่อ');
  formAlert.classList.replace('alert-danger', params.get('next') ? 'alert-secondary' : 'alert-danger');

  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    formAlert.classList.replace('alert-secondary', 'alert-danger');
    const ok = [setValid(email, EMAIL_RE.test(email.value.trim())), setValid(password, password.value.length > 0)].every(Boolean);
    if (!ok) return;
    submitAuth('/api/auth/login', { email: email.value.trim(), password: password.value });
  });
}

// ---------- สมัครสมาชิก ----------
const registerForm = document.getElementById('registerForm');
if (registerForm) {
  const f = {
    name: document.getElementById('name'),
    email: document.getElementById('email'),
    phone: document.getElementById('phone'),
    password: document.getElementById('password'),
    confirm: document.getElementById('confirmPassword'),
  };

  // ---------- แถบวัดความแข็งแรงของรหัสผ่าน (สร้างด้วย JavaScript + DOM) ----------
  const meter = document.createElement('div');
  meter.className = 'mt-2';
  meter.innerHTML = `
    <div class="progress" style="height:6px" role="progressbar" aria-label="ความแข็งแรงของรหัสผ่าน">
      <div class="progress-bar" style="width:0%"></div>
    </div>
    <small class="text-muted d-block mt-1">ใช้อย่างน้อย 8 ตัวอักษร ผสมตัวพิมพ์ใหญ่ ตัวพิมพ์เล็ก และตัวเลข</small>`;
  f.password.closest('.input-group').after(meter); // แทรกต่อจากช่องรหัสผ่าน
  const bar = meter.querySelector('.progress-bar');
  const strengthText = meter.querySelector('small');

  // ให้คะแนน 0–5 ตามความยาวและชนิดตัวอักษรที่ใช้
  function passwordScore(pw) {
    let score = 0;
    if (pw.length >= 8) score++;
    if (pw.length >= 12) score++;
    if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
    if (/\d/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    return score;
  }

  const STRENGTH_LEVELS = [
    { max: 1, label: 'อ่อนมาก', color: 'bg-danger', width: 20 },
    { max: 2, label: 'อ่อน', color: 'bg-danger', width: 40 },
    { max: 3, label: 'พอใช้', color: 'bg-warning', width: 60 },
    { max: 4, label: 'ดี', color: 'bg-info', width: 80 },
    { max: 5, label: 'แข็งแรงมาก', color: 'bg-success', width: 100 },
  ];

  f.password.addEventListener('input', () => {
    const pw = f.password.value;
    if (!pw) {
      bar.style.width = '0%';
      strengthText.textContent = 'ใช้อย่างน้อย 8 ตัวอักษร ผสมตัวพิมพ์ใหญ่ ตัวพิมพ์เล็ก และตัวเลข';
      return;
    }
    const level = STRENGTH_LEVELS.find((l) => passwordScore(pw) <= l.max);
    bar.className = `progress-bar ${level.color}`;
    bar.style.width = `${level.width}%`;
    strengthText.textContent = `ความแข็งแรงของรหัสผ่าน: ${level.label}${pw.length < 8 ? ' (ยังสั้นเกินไป)' : ''}`;
  });

  const validate = () =>
    [
      setValid(f.name, f.name.value.trim().length >= 2),
      setValid(f.email, EMAIL_RE.test(f.email.value.trim())),
      setValid(f.phone, PHONE_RE.test(f.phone.value.replace(/[\s-]/g, ''))),
      setValid(f.password, f.password.value.length >= 8),
      setValid(f.confirm, f.confirm.value.length > 0 && f.confirm.value === f.password.value),
    ].every(Boolean);

  registerForm.addEventListener('input', (e) => {
    if (e.target.classList.contains('is-invalid')) validate();
  });

  registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate()) {
      registerForm.querySelector('.is-invalid')?.focus();
      return;
    }
    submitAuth('/api/auth/register', {
      name: f.name.value.trim(),
      email: f.email.value.trim(),
      phone: f.phone.value.replace(/[\s-]/g, ''),
      password: f.password.value,
    });
  });
}
