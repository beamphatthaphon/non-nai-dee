// สร้างการแจ้งเตือนเมื่อการจองมีการเปลี่ยนแปลง
// การแจ้งเตือนเป็นงานเสริม ถ้าบันทึกไม่สำเร็จจะไม่ทำให้การจองล้มเหลว
const Notification = require('../models/Notification');
const User = require('../models/User');

const STATUS_LABELS = {
  confirmed: 'ยืนยันแล้ว',
  'checked-in': 'เช็คอินแล้ว',
  completed: 'เข้าพักเสร็จสิ้น',
  cancelled: 'ยกเลิกแล้ว',
};

const thaiDate = (d) =>
  new Date(d).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit', timeZone: 'UTC' });

// ข้อความสรุปการจอง เช่น "NND-4K7Q2M · สมชาย ใจดี · Garden Nest · 20 ธ.ค. 69 – 22 ธ.ค. 69"
function describeBooking(booking, { withGuest = true } = {}) {
  const parts = [booking.bookingCode];
  if (withGuest) parts.push(booking.guestName);
  if (booking.room?.name) parts.push(booking.room.name);
  parts.push(`${thaiDate(booking.checkIn)} – ${thaiDate(booking.checkOut)}`);
  return parts.join(' · ');
}

// แจ้งผู้ดูแลระบบทุกคน (ยกเว้นคนที่เป็นผู้กระทำเอง)
async function notifyAdmins(payload, exceptUserId = null) {
  try {
    const admins = await User.find({ role: 'admin' }).select('_id');
    const docs = admins
      .filter((a) => String(a._id) !== String(exceptUserId))
      .map((a) => ({ ...payload, user: a._id }));
    if (docs.length) await Notification.insertMany(docs);
  } catch (err) {
    console.error('สร้างการแจ้งเตือนแอดมินไม่สำเร็จ:', err.message);
  }
}

// แจ้งสมาชิก 1 คน
async function notifyUser(userId, payload) {
  if (!userId) return;
  try {
    await Notification.create({ ...payload, user: userId });
  } catch (err) {
    console.error('สร้างการแจ้งเตือนสมาชิกไม่สำเร็จ:', err.message);
  }
}

module.exports = { STATUS_LABELS, describeBooking, notifyAdmins, notifyUser };
