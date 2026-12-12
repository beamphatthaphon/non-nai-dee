// REST API สมาชิก: /api/auth (สมัครสมาชิก, เข้าสู่ระบบ, ออกจากระบบ, ข้อมูลของฉัน)
const express = require('express');
const User = require('../models/User');
const Session = require('../models/Session');
const { hashPassword, verifyPassword, createSession, requireAuth } = require('../utils/auth');

const router = express.Router();

function validationMessage(err) {
  if (err.name === 'ValidationError') return Object.values(err.errors).map((e) => e.message);
  return null;
}

// POST /api/auth/register — สมัครสมาชิกใหม่ (บทบาทเป็น member เสมอ)
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    if (!password || String(password).length < 8) {
      return res.status(400).json({ message: 'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร' });
    }
    if (email && (await User.exists({ email: String(email).trim().toLowerCase() }))) {
      return res.status(409).json({ message: 'อีเมลนี้เป็นสมาชิกอยู่แล้ว กรุณาเข้าสู่ระบบ' });
    }

    const user = await User.create({
      name,
      email,
      phone: typeof phone === 'string' ? phone.replace(/[\s-]/g, '') : phone,
      passwordHash: hashPassword(password),
      role: 'member',
    });
    const token = await createSession(user);
    res.status(201).json({ token, user });
  } catch (err) {
    const errors = validationMessage(err);
    if (errors) return res.status(400).json({ message: errors[0], errors });
    res.status(500).json({ message: 'สมัครสมาชิกไม่สำเร็จ', error: err.message });
  }
});

// POST /api/auth/login — เข้าสู่ระบบด้วยอีเมลและรหัสผ่าน
router.post('/login', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const user = await User.findOne({ email });
    if (!user || !verifyPassword(req.body.password, user.passwordHash)) {
      return res.status(401).json({ message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' });
    }
    const token = await createSession(user);
    res.json({ token, user });
  } catch (err) {
    res.status(500).json({ message: 'เข้าสู่ระบบไม่สำเร็จ', error: err.message });
  }
});

// GET /api/auth/me — ข้อมูลผู้ใช้ที่เข้าสู่ระบบอยู่
router.get('/me', requireAuth, (req, res) => res.json(req.user));

// POST /api/auth/logout — ออกจากระบบ (ลบ session นี้)
router.post('/logout', requireAuth, async (req, res) => {
  await Session.deleteOne({ token: req.token });
  res.json({ message: 'ออกจากระบบแล้ว' });
});

module.exports = router;
