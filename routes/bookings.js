// REST API การจองห้องพัก: /api/bookings (CRUD ครบ GET, POST, PUT, DELETE)
// ต้องเข้าสู่ระบบก่อน · สมาชิกเห็น/แก้ไขเฉพาะการจองของตัวเอง · ผู้ดูแลระบบจัดการได้ทุกการจอง
const express = require('express');
const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Room = require('../models/Room');
const { toDate, todayInThailand, countNights, countBookedRooms } = require('../utils/availability');
const { requireAuth, requireAdmin } = require('../utils/auth');
const { STATUS_LABELS, describeBooking, notifyAdmins, notifyUser } = require('../utils/notify');

const router = express.Router();
router.use(requireAuth); // ทุก API ในไฟล์นี้ต้อง login

const ROOM_FIELDS = 'name nameTh slug images price';
const isAdmin = (req) => req.user.role === 'admin';
const isOwner = (req, booking) => booking.user && String(booking.user._id || booking.user) === String(req.user._id);

// ตรวจข้อมูลการจอง เช็คห้องว่าง และคำนวณราคาที่ฝั่งเซิร์ฟเวอร์ (ไม่เชื่อราคาจากหน้าเว็บ)
// input = ข้อมูลจาก req.body (รวมกับข้อมูลเดิมกรณีแก้ไข)
async function prepareBooking(input, { bookingId = null, checkPast = true } = {}) {
  const errors = [];

  const roomKey = String(input.room || '');
  const room = mongoose.isValidObjectId(roomKey)
    ? await Room.findById(roomKey)
    : await Room.findOne({ slug: roomKey });
  if (!room) errors.push('กรุณาเลือกประเภทห้องที่ถูกต้อง');

  const checkIn = toDate(input.checkIn);
  const checkOut = toDate(input.checkOut);
  if (!checkIn || !checkOut) {
    errors.push('กรุณาระบุวันเช็คอินและวันเช็คเอาท์');
  } else {
    if (checkOut <= checkIn) errors.push('วันเช็คเอาท์ต้องอยู่หลังวันเช็คอิน');
    if (checkPast && checkIn < todayInThailand()) errors.push('ไม่สามารถจองย้อนหลังได้');
  }

  const guests = parseInt(input.guests, 10);
  const roomCount = parseInt(input.rooms ?? 1, 10);
  if (!(guests >= 1)) errors.push('จำนวนผู้เข้าพักต้องมีอย่างน้อย 1 ท่าน');
  if (!(roomCount >= 1)) errors.push('ต้องจองอย่างน้อย 1 ห้อง');
  if (room && guests >= 1 && roomCount >= 1 && guests > room.maxGuests * roomCount) {
    errors.push(`${room.name} รองรับได้สูงสุด ${room.maxGuests} ท่านต่อห้อง กรุณาเพิ่มจำนวนห้อง`);
  }

  const status = input.status || 'confirmed';
  if (!Booking.STATUSES.includes(status)) errors.push('สถานะการจองไม่ถูกต้อง');

  if (errors.length) return { errors };

  // เช็คห้องว่าง (การจองที่ยกเลิกแล้วไม่ต้องเช็ค)
  if (status !== 'cancelled') {
    const booked = await countBookedRooms(room._id, checkIn, checkOut, bookingId);
    const available = room.totalRooms - booked;
    if (roomCount > available) {
      return {
        errors: [
          available > 0
            ? `${room.name} ว่างเพียง ${available} ห้องในช่วงวันที่เลือก`
            : `${room.name} เต็มแล้วในช่วงวันที่เลือก กรุณาเลือกวันอื่นหรือห้องประเภทอื่น`,
        ],
      };
    }
  }

  const nights = countNights(checkIn, checkOut);
  return {
    data: {
      room: room._id,
      guestName: input.guestName,
      email: input.email,
      phone: typeof input.phone === 'string' ? input.phone.replace(/[\s-]/g, '') : input.phone,
      checkIn,
      checkOut,
      guests,
      rooms: roomCount,
      nights,
      totalPrice: nights * room.price * roomCount,
      specialRequest: input.specialRequest || '',
      status,
    },
  };
}

// แปลง error ของ Mongoose ให้อ่านง่าย
function handleError(res, err) {
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: errors[0], errors });
  }
  res.status(500).json({ message: 'เกิดข้อผิดพลาดที่เซิร์ฟเวอร์', error: err.message });
}

// หาการจองที่ผู้ใช้คนนี้มีสิทธิ์เห็น (admin เห็นทุกการจอง, สมาชิกเห็นของตัวเอง)
async function findAllowedBooking(req) {
  if (!mongoose.isValidObjectId(req.params.id)) return null;
  const booking = await Booking.findById(req.params.id);
  if (!booking) return null;
  if (!isAdmin(req) && !isOwner(req, booking)) return null;
  return booking;
}

// GET /api/bookings?q=คำค้น&status=confirmed — ดูรายการจอง (ค้นหา/กรองได้)
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (!isAdmin(req)) filter.user = req.user._id; // สมาชิกเห็นเฉพาะของตัวเอง
    if (req.query.status) filter.status = req.query.status;
    if (req.query.q) {
      const safe = req.query.q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(safe, 'i');
      filter.$or = [{ guestName: regex }, { email: regex }, { phone: regex }, { bookingCode: regex }];
    }
    const bookings = await Booking.find(filter)
      .populate('room', ROOM_FIELDS)
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    handleError(res, err);
  }
});

// GET /api/bookings/:id — ดูการจอง 1 รายการ
router.get('/:id', async (req, res) => {
  try {
    const booking = await findAllowedBooking(req);
    if (!booking) return res.status(404).json({ message: 'ไม่พบการจองนี้' });
    await booking.populate('room');
    res.json(booking);
  } catch (err) {
    handleError(res, err);
  }
});

// POST /api/bookings — สร้างการจองใหม่ (รับข้อมูลจาก req.body) ผูกกับสมาชิกที่ login อยู่
router.post('/', async (req, res) => {
  try {
    const { errors, data } = await prepareBooking(req.body, { checkPast: true });
    if (errors) return res.status(400).json({ message: errors[0], errors });

    const booking = await Booking.create({ ...data, user: req.user._id });
    await booking.populate('room', ROOM_FIELDS);

    // แจ้งเตือนแอดมินว่ามีการจองใหม่
    await notifyAdmins(
      { type: 'booking-new', title: 'การจองใหม่', message: describeBooking(booking), booking: booking._id },
      req.user._id
    );

    res.status(201).json(booking);
  } catch (err) {
    handleError(res, err);
  }
});

// PUT /api/bookings/:id — แก้ไขการจอง (ส่งมาเฉพาะฟิลด์ที่ต้องการแก้ก็ได้)
// สมาชิก: แก้ไขได้เฉพาะการจองที่ยังเป็น "ยืนยันแล้ว" และเปลี่ยนสถานะได้แค่ "ยกเลิก"
router.put('/:id', async (req, res) => {
  try {
    const existing = await findAllowedBooking(req);
    if (!existing) return res.status(404).json({ message: 'ไม่พบการจองนี้' });

    if (!isAdmin(req)) {
      if (existing.status !== 'confirmed') {
        return res.status(400).json({ message: 'การจองนี้แก้ไขไม่ได้แล้ว กรุณาติดต่อโรงแรม' });
      }
      if (req.body.status && !['confirmed', 'cancelled'].includes(req.body.status)) {
        return res.status(403).json({ message: 'สมาชิกเปลี่ยนสถานะได้เฉพาะการยกเลิกการจองเท่านั้น' });
      }
    }

    const input = { ...existing.toObject(), room: existing.room.toString(), ...req.body };
    const { errors, data } = await prepareBooking(input, { bookingId: existing._id, checkPast: !isAdmin(req) });
    if (errors) return res.status(400).json({ message: errors[0], errors });

    const oldStatus = existing.status;
    existing.set(data);
    await existing.save();
    await existing.populate('room', ROOM_FIELDS);

    // แจ้งเตือนอีกฝ่าย: แอดมินแก้ → แจ้งลูกค้าเจ้าของการจอง · ลูกค้าแก้ → แจ้งแอดมิน
    const statusChanged = oldStatus !== existing.status;
    const base = { booking: existing._id };
    if (isAdmin(req)) {
      if (existing.user && String(existing.user) !== String(req.user._id)) {
        await notifyUser(existing.user, {
          ...base,
          type: statusChanged ? 'booking-status' : 'booking-updated',
          title: statusChanged
            ? `สถานะการจอง: ${STATUS_LABELS[existing.status]}`
            : 'โรงแรมแก้ไขรายละเอียดการจองของคุณ',
          message: describeBooking(existing, { withGuest: false }),
        });
      }
    } else {
      const cancelled = statusChanged && existing.status === 'cancelled';
      await notifyAdmins(
        {
          ...base,
          type: cancelled ? 'booking-cancelled' : 'booking-updated',
          title: cancelled ? 'ลูกค้ายกเลิกการจอง' : 'ลูกค้าแก้ไขการจอง',
          message: describeBooking(existing),
        },
        req.user._id
      );
    }

    res.json(existing);
  } catch (err) {
    handleError(res, err);
  }
});

// DELETE /api/bookings/:id — ลบการจอง (เฉพาะผู้ดูแลระบบ · สมาชิกใช้การยกเลิกแทน)
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'ไม่พบการจองนี้' });
    const booking = await Booking.findByIdAndDelete(req.params.id).populate('room', ROOM_FIELDS);
    if (!booking) return res.status(404).json({ message: 'ไม่พบการจองนี้' });

    // แจ้งลูกค้าเจ้าของการจอง (ถ้ามี)
    if (booking.user && String(booking.user) !== String(req.user._id)) {
      await notifyUser(booking.user, {
        type: 'booking-deleted',
        title: 'โรงแรมยกเลิกการจองของคุณ',
        message: `${describeBooking(booking, { withGuest: false })} · กรุณาติดต่อโรงแรมหากมีข้อสงสัย`,
      });
    }
    res.json({ message: `ลบการจอง ${booking.bookingCode} เรียบร้อยแล้ว`, booking });
  } catch (err) {
    handleError(res, err);
  }
});

module.exports = router;
