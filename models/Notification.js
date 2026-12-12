// Model การแจ้งเตือน (Notification) — 1 เอกสารต่อผู้รับ 1 คน
// สร้างอัตโนมัติเมื่อมีการจองใหม่ / แก้ไข / เปลี่ยนสถานะ / ยกเลิก / ลบการจอง (ดู utils/notify.js)
const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // ผู้รับการแจ้งเตือน
  type: {
    type: String,
    enum: ['booking-new', 'booking-updated', 'booking-status', 'booking-cancelled', 'booking-deleted'],
    required: true,
  },
  title: { type: String, required: true },
  message: { type: String, default: '' },
  booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
  read: { type: Boolean, default: false },
  // เก็บไว้ 30 วันแล้ว MongoDB ลบให้อัตโนมัติ
  createdAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 * 30 },
});

notificationSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
