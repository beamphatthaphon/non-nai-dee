// Non Nai Dee Beachfront Resort — ระบบจองห้องพัก
// Express + MongoDB (Mongoose) และให้บริการหน้าเว็บจากโฟลเดอร์ public
// โหลดค่าจากไฟล์ .env (ถ้ามี) เช่น MONGODB_URI ของ MongoDB Atlas
// ไฟล์ .env อยู่ใน .gitignore จึงไม่ขึ้น GitHub · ถ้าไม่มีไฟล์ จะใช้ MongoDB ในเครื่องแทน
try {
  process.loadEnvFile(); // มีใน Node.js 20.12 ขึ้นไป ไม่ต้องติดตั้งแพ็กเกจเพิ่ม
} catch {
  /* ไม่มีไฟล์ .env */
}
const fs = require('fs');
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');

const Room = require('./models/Room');
const User = require('./models/User');
const roomTypes = require('./data/rooms');
const defaultAdmin = require('./data/admin');
const { hashPassword, loadUser } = require('./utils/auth');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const roomRoutes = require('./routes/rooms');
const bookingRoutes = require('./routes/bookings');
const notificationRoutes = require('./routes/notifications');

const PORT = process.env.PORT || 3000;
// ใช้ MongoDB ในเครื่องเป็นค่าเริ่มต้น หรือกำหนด MONGODB_URI เพื่อใช้ MongoDB Atlas
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/nonnaidee';

const app = express();

app.use(express.json({ limit: '8mb' })); // อ่าน JSON จาก req.body (เผื่อแอดมินอัปโหลดภาพห้อง)
app.use(express.urlencoded({ extended: true })); // อ่านข้อมูลจากฟอร์มแบบปกติ

// ภาพห้องพัก: ขอภาพแบบไม่ใส่นามสกุล เช่น /images/rooms/garden-nest
// ถ้ามีภาพถ่าย (.jpg .jpeg .webp .png) ในโฟลเดอร์จะใช้ภาพนั้น ถ้าไม่มีจะใช้ภาพประกอบ .svg
// ห้องที่แอดมินเพิ่มใหม่และยังไม่มีภาพ จะแสดงภาพ placeholder
const IMAGE_DIR = path.join(__dirname, 'public', 'images');
const IMAGE_TYPES = ['.jpg', '.jpeg', '.webp', '.png', '.svg'];
app.get(['/images/:name', '/images/rooms/:name'], (req, res, next) => {
  const { name } = req.params;
  if (!/^[a-z0-9-]+$/.test(name)) return next(); // มีนามสกุลหรือชื่อแปลก ๆ ให้ express.static จัดการ
  const isRoom = req.path.startsWith('/images/rooms/');
  const folder = isRoom ? path.join(IMAGE_DIR, 'rooms') : IMAGE_DIR;
  let file = IMAGE_TYPES.map((ext) => path.join(folder, name + ext)).find((f) => fs.existsSync(f));
  if (!file && isRoom) file = path.join(IMAGE_DIR, 'room-placeholder.svg');
  if (!file) return next();
  res.set('Cache-Control', 'no-cache'); // เปลี่ยนภาพแล้วเห็นผลทันที
  res.sendFile(file);
});

app.use(express.static(path.join(__dirname, 'public'))); // ให้บริการหน้าเว็บ

app.use('/api', loadUser); // อ่าน token จาก header แล้วรู้ว่าใครเรียก API
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/notifications', notificationRoutes);

// GET /api/health — ตรวจสถานะเซิร์ฟเวอร์และการเชื่อมต่อฐานข้อมูล (ใช้เป็น Health Check ของ Render ได้)
app.get('/api/health', (req, res) => {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  const database = states[mongoose.connection.readyState] || 'unknown';
  const ok = database === 'connected';
  res.status(ok ? 200 : 503).json({
    status: ok ? 'ok' : 'error',
    database,
    uptime: Math.round(process.uptime()), // วินาทีที่เซิร์ฟเวอร์ทำงานมา
    time: new Date().toISOString(),
  });
});

// API ที่ไม่มีอยู่จริง
app.use('/api', (req, res) => res.status(404).json({ message: 'ไม่พบ API นี้' }));

async function start() {
  try {
    await mongoose.connect(MONGODB_URI);
    // แสดงแค่ชื่อเครื่องฐานข้อมูล ไม่แสดงรหัสผ่าน
    console.log(`✅ เชื่อมต่อ MongoDB สำเร็จ (${mongoose.connection.host})`);

    // ถ้ายังไม่มีข้อมูลประเภทห้อง ให้เพิ่มให้อัตโนมัติ
    if ((await Room.countDocuments()) === 0) {
      await Room.insertMany(roomTypes);
      console.log(`🛏️  เพิ่มประเภทห้องเริ่มต้น ${roomTypes.length} แบบ`);
    }

    // ถ้ายังไม่มีผู้ดูแลระบบ ให้สร้างบัญชีแอดมินเริ่มต้น (ดู data/admin.js)
    if (!(await User.exists({ role: 'admin' }))) {
      await User.create({
        name: defaultAdmin.name,
        email: defaultAdmin.email,
        phone: defaultAdmin.phone,
        passwordHash: hashPassword(defaultAdmin.password),
        role: 'admin',
      });
      console.log(`🔑 สร้างบัญชีผู้ดูแลระบบ ${defaultAdmin.email} (รหัสผ่านดูได้ที่ data/admin.js)`);
    }

    app.listen(PORT, () => console.log(`🌊 Non Nai Dee พร้อมใช้งานที่ http://localhost:${PORT}`));
  } catch (err) {
    console.error('❌ เชื่อมต่อ MongoDB ไม่สำเร็จ:', err.message);
    process.exit(1);
  }
}

start();
