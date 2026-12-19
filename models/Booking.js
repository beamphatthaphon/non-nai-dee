// Model การจองห้องพัก (Booking) — ข้อมูลหลักของระบบที่ทำ CRUD ครบ 4 อย่าง
const mongoose = require('mongoose');

const STATUSES = ['confirmed', 'checked-in', 'completed', 'cancelled'];

const bookingSchema = new mongoose.Schema(
  {
    bookingCode: { type: String, unique: true }, // รหัสการจอง เช่น NND-4K7Q2M (สร้างอัตโนมัติ)
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // สมาชิกที่จอง (ไม่มี = จองผ่านโรงแรมโดยตรง)
    room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: [true, 'กรุณาเลือกประเภทห้อง'] },
    guestName: {
      type: String,
      required: [true, 'กรุณากรอกชื่อผู้เข้าพัก'],
      trim: true,
      minlength: [2, 'ชื่อผู้เข้าพักต้องมีอย่างน้อย 2 ตัวอักษร'],
    },
    email: {
      type: String,
      required: [true, 'กรุณากรอกอีเมล'],
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'รูปแบบอีเมลไม่ถูกต้อง'],
    },
    phone: {
      type: String,
      required: [true, 'กรุณากรอกเบอร์โทรศัพท์'],
      trim: true,
      match: [/^0\d{8,9}$/, 'เบอร์โทรศัพท์ต้องขึ้นต้นด้วย 0 และมี 9–10 หลัก'],
    },
    checkIn: { type: Date, required: [true, 'กรุณาระบุวันเช็คอิน'] },
    checkOut: { type: Date, required: [true, 'กรุณาระบุวันเช็คเอาท์'] },
    guests: { type: Number, required: true, min: [1, 'ผู้เข้าพักต้องมีอย่างน้อย 1 ท่าน'] },
    rooms: { type: Number, default: 1, min: [1, 'ต้องจองอย่างน้อย 1 ห้อง'] },
    nights: { type: Number, required: true, min: 1 },
    totalPrice: { type: Number, required: true, min: 0 },
    specialRequest: { type: String, trim: true, maxlength: 500, default: '' },
    status: { type: String, enum: STATUSES, default: 'confirmed' },
  },
  { timestamps: true }
);

// สร้างรหัสการจองให้อัตโนมัติก่อนบันทึกครั้งแรก
bookingSchema.pre('validate', function (next) {
  if (!this.bookingCode) {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
    this.bookingCode = `NND-${code}`;
  }
  next();
});

// ดัชนี (index) ช่วยให้ MongoDB ค้นหาได้เร็วขึ้นเมื่อข้อมูลการจองมีจำนวนมาก
bookingSchema.index({ room: 1, checkIn: 1, checkOut: 1 }); // ใช้ตอนเช็คห้องว่าง (utils/availability.js)
bookingSchema.index({ user: 1, createdAt: -1 }); // ใช้ตอนเปิดหน้า "การจองของฉัน"

const Booking = mongoose.model('Booking', bookingSchema);
Booking.STATUSES = STATUSES;

module.exports = Booking;
