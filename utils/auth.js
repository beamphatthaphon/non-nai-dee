// ระบบสมาชิก: เข้ารหัสรหัสผ่าน, สร้าง session และ middleware ตรวจสิทธิ์
// ใช้โมดูล crypto ที่มากับ Node.js จึงไม่ต้องติดตั้งแพ็กเกจเพิ่ม
const crypto = require('crypto');
const Session = require('../models/Session');

const SESSION_DAYS = 7;

// เข้ารหัสรหัสผ่านแบบ scrypt + salt สุ่ม → เก็บเป็น "salt:hash"
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, hash] = String(stored || '').split(':');
  if (!salt || !hash) return false;
  const test = crypto.scryptSync(String(password), salt, 64);
  return crypto.timingSafeEqual(test, Buffer.from(hash, 'hex'));
}

// สร้าง session ใหม่หลัง login / สมัครสมาชิก แล้วคืน token
async function createSession(user) {
  const token = crypto.randomBytes(32).toString('hex');
  await Session.create({
    token,
    user: user._id,
    expiresAt: new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000),
  });
  return token;
}

// อ่าน token จาก header แล้วแนบข้อมูลผู้ใช้ไว้ที่ req.user (ถ้ามี)
async function loadUser(req, res, next) {
  try {
    const header = req.get('Authorization') || '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : null;
    if (token) {
      const session = await Session.findOne({ token, expiresAt: { $gt: new Date() } }).populate('user');
      if (session && session.user) {
        req.user = session.user;
        req.token = token;
      }
    }
    next();
  } catch (err) {
    next(err);
  }
}

// ต้องเข้าสู่ระบบก่อน
function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ message: 'กรุณาเข้าสู่ระบบก่อน' });
  next();
}

// ต้องเป็นผู้ดูแลระบบ (admin)
function requireAdmin(req, res, next) {
  if (!req.user) return res.status(401).json({ message: 'กรุณาเข้าสู่ระบบก่อน' });
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'เฉพาะผู้ดูแลระบบเท่านั้น' });
  next();
}

module.exports = { hashPassword, verifyPassword, createSession, loadUser, requireAuth, requireAdmin };
