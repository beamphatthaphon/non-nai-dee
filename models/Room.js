// Model ประเภทห้องพัก (Room)
// แต่ละเอกสารคือ "ประเภทห้อง" 1 แบบ เช่น Garden Nest ซึ่งมีจำนวนห้องจริงอยู่ totalRooms ห้อง
// ผู้ดูแลระบบ เพิ่ม/แก้ไข/ลบ ได้จากหน้า admin.html
const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true }, // ใช้ใน URL เช่น garden-nest (สร้างจากชื่อห้อง)
    name: { type: String, required: [true, 'กรุณากรอกชื่อห้อง (ภาษาอังกฤษ)'], trim: true },
    nameTh: { type: String, trim: true, default: '' },
    category: { type: String, enum: ['room', 'suite', 'villa'], default: 'room' },
    tagline: { type: String, trim: true, default: '' }, // คำโปรยสั้น ๆ ของห้อง
    description: { type: String, trim: true, default: '' },
    highlights: [String], // จุดเด่นเฉพาะของห้องนี้
    view: { type: String, enum: ['garden', 'pool', 'sea', 'beachfront'], required: [true, 'กรุณาเลือกวิว'] },
    price: { type: Number, required: [true, 'กรุณากรอกราคาต่อคืน'], min: [0, 'ราคาต้องไม่ติดลบ'] },
    maxGuests: { type: Number, required: [true, 'กรุณากรอกจำนวนผู้เข้าพักสูงสุด'], min: [1, 'ผู้เข้าพักต้องมีอย่างน้อย 1 ท่าน'] },
    size: { type: Number, required: [true, 'กรุณากรอกขนาดห้อง'], min: [1, 'ขนาดห้องไม่ถูกต้อง'] },
    bed: { type: String, required: [true, 'กรุณากรอกรายละเอียดเตียง'], trim: true },
    totalRooms: { type: Number, required: [true, 'กรุณากรอกจำนวนห้อง'], min: [0, 'จำนวนห้องต้องไม่ติดลบ'] },
    amenities: [String],
    images: [String],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Room', roomSchema);
