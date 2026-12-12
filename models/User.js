// Model สมาชิก (User) — มี 2 บทบาท: member (สมาชิกทั่วไป) และ admin (ผู้ดูแลระบบ)
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'กรุณากรอกชื่อ–นามสกุล'],
      trim: true,
      minlength: [2, 'ชื่อต้องมีอย่างน้อย 2 ตัวอักษร'],
    },
    email: {
      type: String,
      required: [true, 'กรุณากรอกอีเมล'],
      unique: true,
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
    passwordHash: { type: String, required: true }, // เก็บรหัสผ่านที่เข้ารหัสแล้วเท่านั้น
    role: { type: String, enum: ['member', 'admin'], default: 'member' },
  },
  {
    timestamps: true,
    // ไม่ส่ง passwordHash ออกไปทาง API
    toJSON: {
      transform(doc, ret) {
        delete ret.passwordHash;
        return ret;
      },
    },
  }
);

module.exports = mongoose.model('User', userSchema);
