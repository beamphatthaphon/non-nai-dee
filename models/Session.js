// Model การเข้าสู่ระบบ (Session) — 1 เอกสารต่อการ login 1 ครั้ง
// หน้าเว็บเก็บ token ไว้ แล้วส่งมากับทุก request ใน header: Authorization: Bearer <token>
const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  token: { type: String, required: true, unique: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  // MongoDB ลบ session ที่หมดอายุให้อัตโนมัติ (TTL index)
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
});

module.exports = mongoose.model('Session', sessionSchema);
