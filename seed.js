// เพิ่มข้อมูลตัวอย่าง: ประเภทห้อง 9 แบบ + บัญชีแอดมิน + สมาชิกตัวอย่าง 2 คน + การจองตัวอย่าง 6 รายการ
// ใช้คำสั่ง: npm run seed   (ข้อมูลการจองเดิมจะถูกลบและแทนที่ด้วยข้อมูลตัวอย่าง)
// โหลดค่าจากไฟล์ .env (ถ้ามี) เช่น MONGODB_URI ของ MongoDB Atlas
// ไฟล์ .env อยู่ใน .gitignore จึงไม่ขึ้น GitHub · ถ้าไม่มีไฟล์ จะใช้ MongoDB ในเครื่องแทน
try {
  process.loadEnvFile(); // มีใน Node.js 20.12 ขึ้นไป ไม่ต้องติดตั้งแพ็กเกจเพิ่ม
} catch {
  /* ไม่มีไฟล์ .env */
}
const mongoose = require('mongoose');
const Room = require('./models/Room');
const Booking = require('./models/Booking');
const User = require('./models/User');
const Session = require('./models/Session');
const Notification = require('./models/Notification');
const defaultAdmin = require('./data/admin');
const { hashPassword } = require('./utils/auth');
const roomTypes = require('./data/rooms');
const { todayInThailand, DAY_MS } = require('./utils/availability');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/nonnaidee';

// สมาชิกตัวอย่างสำหรับทดสอบ (รหัสผ่านเดียวกันทั้งคู่)
const SAMPLE_MEMBER_PASSWORD = 'example1234';
const sampleMembers = [
  { name: 'สมชาย ใจดี', email: 'somchai@example.com', phone: '0812345678' },
  { name: 'Anna Schmidt', email: 'anna.schmidt@example.com', phone: '0898765432' },
];

// การจองที่อีเมลตรงกับสมาชิกตัวอย่างจะผูกกับบัญชีนั้น ที่เหลือถือว่าจองผ่านโรงแรมโดยตรง
const sampleBookings = [
  { slug: 'andaman-sea-view', guestName: 'สมชาย ใจดี', email: 'somchai@example.com', phone: '0812345678', inDays: 3, nights: 2, guests: 2, rooms: 1, specialRequest: 'ขอห้องชั้นสูง' },
  { slug: 'longtail-family-suite', guestName: 'Anna Schmidt', email: 'anna.schmidt@example.com', phone: '0898765432', inDays: 7, nights: 4, guests: 4, rooms: 1, specialRequest: 'ต้องการเตียงเด็กเพิ่ม 1 เตียง' },
  { slug: 'sunset-beach-villa', guestName: 'ณัฐธิดา ทะเลสวย', email: 'nattida@example.com', phone: '0623456789', inDays: 14, nights: 3, guests: 2, rooms: 1, specialRequest: 'ฉลองครบรอบแต่งงาน' },
  { slug: 'garden-nest', guestName: 'Kenji Tanaka', email: 'kenji.t@example.com', phone: '0934567890', inDays: 1, nights: 5, guests: 3, rooms: 2, specialRequest: '' },
  { slug: 'lagoon-pool-access', guestName: 'พิมพ์ชนก แสงอรุณ', email: 'pimchanok@example.com', phone: '0845678901', inDays: 0, nights: 2, guests: 2, rooms: 1, specialRequest: 'เช็คอินช่วงดึก ประมาณ 22:00', status: 'checked-in' },
  { slug: 'railay-sky-penthouse', guestName: 'David Miller', email: 'david.miller@example.com', phone: '0956789012', inDays: 20, nights: 2, guests: 3, rooms: 1, specialRequest: 'ขอรถรับจากสนามบินกระบี่', status: 'cancelled' },
];

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log(`เชื่อมต่อ MongoDB สำเร็จ (${mongoose.connection.host})`);

  // อัปเดต/เพิ่มประเภทห้อง (ใช้ slug เป็นตัวระบุ)
  for (const room of roomTypes) {
    await Room.findOneAndUpdate({ slug: room.slug }, room, { upsert: true, new: true });
  }
  // ลบประเภทห้องเก่าที่ไม่มีในรายการแล้ว
  await Room.deleteMany({ slug: { $nin: roomTypes.map((r) => r.slug) } });
  const rooms = await Room.find();
  const bySlug = Object.fromEntries(rooms.map((r) => [r.slug, r]));
  console.log(`ประเภทห้อง: ${rooms.length} แบบ`);

  // บัญชีแอดมิน (รีเซ็ตรหัสผ่านกลับเป็นค่าใน data/admin.js)
  await User.findOneAndUpdate(
    { email: defaultAdmin.email },
    { name: defaultAdmin.name, phone: defaultAdmin.phone, passwordHash: hashPassword(defaultAdmin.password), role: 'admin' },
    { upsert: true }
  );
  // สมาชิกตัวอย่าง
  const membersByEmail = {};
  for (const m of sampleMembers) {
    membersByEmail[m.email] = await User.findOneAndUpdate(
      { email: m.email },
      { ...m, passwordHash: hashPassword(SAMPLE_MEMBER_PASSWORD), role: 'member' },
      { upsert: true, new: true }
    );
  }
  await Session.deleteMany({}); // ให้ทุกคน login ใหม่
  console.log(`บัญชีผู้ใช้: แอดมิน 1 คน + สมาชิกตัวอย่าง ${sampleMembers.length} คน`);

  await Booking.deleteMany({});
  await Notification.deleteMany({}); // การแจ้งเตือนของการจองเก่าไม่ใช้แล้ว
  const today = todayInThailand();
  for (const b of sampleBookings) {
    const room = bySlug[b.slug];
    const checkIn = new Date(today.getTime() + b.inDays * DAY_MS);
    const checkOut = new Date(checkIn.getTime() + b.nights * DAY_MS);
    await Booking.create({
      room: room._id,
      user: membersByEmail[b.email]?._id,
      guestName: b.guestName,
      email: b.email,
      phone: b.phone,
      checkIn,
      checkOut,
      guests: b.guests,
      rooms: b.rooms,
      nights: b.nights,
      totalPrice: b.nights * room.price * b.rooms,
      specialRequest: b.specialRequest,
      status: b.status || 'confirmed',
    });
  }
  console.log(`การจองตัวอย่าง: ${sampleBookings.length} รายการ`);

  await mongoose.disconnect();
  console.log('เสร็จสิ้น ✅');
}

seed().catch((err) => {
  console.error('Seed ไม่สำเร็จ:', err.message);
  process.exit(1);
});
