// ฟังก์ชันช่วยเรื่องวันที่และการเช็คห้องว่าง
const Booking = require('../models/Booking');

const DAY_MS = 24 * 60 * 60 * 1000;

// แปลง "YYYY-MM-DD" หรือ Date เป็น Date (เวลา 00:00 UTC) — คืน null ถ้าไม่ถูกต้อง
function toDate(value) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

// วันนี้ตามเวลาประเทศไทย
function todayInThailand() {
  return toDate(new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Bangkok' }));
}

function countNights(checkIn, checkOut) {
  return Math.round((checkOut - checkIn) / DAY_MS);
}

// นับจำนวนห้องของประเภทนี้ที่ถูกจองไปแล้วในช่วงวันที่ทับกัน (ไม่นับการจองที่ยกเลิก)
// ช่วงวันที่ทับกันเมื่อ: เช็คอินเดิม < เช็คเอาท์ใหม่ และ เช็คเอาท์เดิม > เช็คอินใหม่
async function countBookedRooms(roomId, checkIn, checkOut, excludeBookingId = null) {
  const filter = {
    room: roomId,
    status: { $ne: 'cancelled' },
    checkIn: { $lt: checkOut },
    checkOut: { $gt: checkIn },
  };
  if (excludeBookingId) filter._id = { $ne: excludeBookingId };

  const bookings = await Booking.find(filter).select('rooms');
  return bookings.reduce((sum, b) => sum + b.rooms, 0);
}

module.exports = { DAY_MS, toDate, todayInThailand, countNights, countBookedRooms };
