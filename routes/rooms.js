// REST API ประเภทห้องพัก: /api/rooms
// ทุกคนดูได้ (GET) · เฉพาะผู้ดูแลระบบที่เพิ่ม/แก้ไข/ลบ/เปลี่ยนภาพได้ (POST, PUT, DELETE)
const fs = require('fs');
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const Room = require('../models/Room');
const Booking = require('../models/Booking');
const { toDate, todayInThailand, countBookedRooms } = require('../utils/availability');
const { requireAdmin } = require('../utils/auth');

const router = express.Router();
const ROOM_IMAGE_DIR = path.join(__dirname, '..', 'public', 'images', 'rooms');
const ROOM_FIELDS = ['name', 'nameTh', 'category', 'tagline', 'description', 'view', 'price', 'maxGuests', 'size', 'bed', 'totalRooms', 'highlights', 'amenities'];

// หาห้องจาก _id หรือ slug
function findRoom(id) {
  return mongoose.isValidObjectId(id) ? Room.findById(id) : Room.findOne({ slug: id });
}

// เลือกเฉพาะฟิลด์ที่แก้ไขได้จาก req.body (กันการส่ง slug/images มาเปลี่ยนเอง)
function pickRoomFields(body) {
  const data = {};
  for (const field of ROOM_FIELDS) if (body[field] !== undefined) data[field] = body[field];
  for (const field of ['highlights', 'amenities']) {
    if (typeof data[field] === 'string') data[field] = data[field].split(/\n|,/);
    if (Array.isArray(data[field])) data[field] = data[field].map((s) => String(s).trim()).filter(Boolean);
  }
  return data;
}

// ลบไฟล์ภาพถ่ายของห้อง (.jpg .jpeg .png .webp) · ภาพประกอบ .svg เก็บไว้เป็นภาพสำรอง
function removePhotos(slug) {
  for (const ext of ['.jpg', '.jpeg', '.png', '.webp']) {
    const file = path.join(ROOM_IMAGE_DIR, slug + ext);
    if (fs.existsSync(file)) fs.unlinkSync(file);
  }
}

// "Garden Nest" -> "garden-nest"
function slugify(name) {
  return String(name || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function handleError(res, err) {
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: errors[0], errors });
  }
  if (err.name === 'CastError') return res.status(400).json({ message: `ข้อมูล ${err.path} ไม่ถูกต้อง` });
  res.status(500).json({ message: 'เกิดข้อผิดพลาดที่เซิร์ฟเวอร์', error: err.message });
}

// GET /api/rooms?checkIn=2026-12-20&checkOut=2026-12-22
// คืนรายการประเภทห้องทั้งหมด ถ้าส่งวันที่มาด้วยจะบอกจำนวนห้องว่าง (availableRooms)
router.get('/', async (req, res) => {
  try {
    const rooms = await Room.find().sort({ price: 1 }).lean();
    const checkIn = toDate(req.query.checkIn);
    const checkOut = toDate(req.query.checkOut);

    if (checkIn && checkOut && checkOut > checkIn) {
      for (const room of rooms) {
        const booked = await countBookedRooms(room._id, checkIn, checkOut);
        room.availableRooms = Math.max(room.totalRooms - booked, 0);
      }
    }
    res.json(rooms);
  } catch (err) {
    handleError(res, err);
  }
});

// GET /api/rooms/:id?checkIn=...&checkOut=... — ค้นหาด้วย _id หรือ slug ก็ได้
router.get('/:id', async (req, res) => {
  try {
    const room = await findRoom(req.params.id).lean();
    if (!room) return res.status(404).json({ message: 'ไม่พบประเภทห้องนี้' });

    const checkIn = toDate(req.query.checkIn);
    const checkOut = toDate(req.query.checkOut);
    if (checkIn && checkOut && checkOut > checkIn) {
      const booked = await countBookedRooms(room._id, checkIn, checkOut);
      room.availableRooms = Math.max(room.totalRooms - booked, 0);
    }
    res.json(room);
  } catch (err) {
    handleError(res, err);
  }
});

// POST /api/rooms — เพิ่มประเภทห้องใหม่ (admin)
router.post('/', requireAdmin, async (req, res) => {
  try {
    const data = pickRoomFields(req.body);
    const slug = slugify(data.name);
    if (!slug) return res.status(400).json({ message: 'ชื่อห้องต้องเป็นภาษาอังกฤษหรือตัวเลขอย่างน้อย 1 ตัว' });
    if (await Room.exists({ slug })) return res.status(409).json({ message: 'มีห้องชื่อนี้อยู่แล้ว กรุณาใช้ชื่ออื่น' });

    const room = await Room.create({ ...data, slug, images: [`images/rooms/${slug}`] });
    res.status(201).json(room);
  } catch (err) {
    handleError(res, err);
  }
});

// PUT /api/rooms/:id — แก้ไขข้อมูลห้อง (admin) · slug คงเดิมเพื่อไม่ให้ลิงก์และภาพเสีย
router.put('/:id', requireAdmin, async (req, res) => {
  try {
    const room = await findRoom(req.params.id);
    if (!room) return res.status(404).json({ message: 'ไม่พบประเภทห้องนี้' });
    room.set(pickRoomFields(req.body));
    await room.save();
    res.json(room);
  } catch (err) {
    handleError(res, err);
  }
});

// DELETE /api/rooms/:id — ลบประเภทห้อง (admin) · ลบไม่ได้ถ้ายังมีการจองที่กำลังจะมาถึง
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const room = await findRoom(req.params.id);
    if (!room) return res.status(404).json({ message: 'ไม่พบประเภทห้องนี้' });

    const activeBookings = await Booking.countDocuments({
      room: room._id,
      status: { $in: ['confirmed', 'checked-in'] },
      checkOut: { $gte: todayInThailand() },
    });
    if (activeBookings > 0) {
      return res.status(409).json({
        message: `ลบไม่ได้ เพราะยังมีการจองที่ใช้งานอยู่ ${activeBookings} รายการ กรุณายกเลิกหรือย้ายการจองก่อน`,
      });
    }

    await room.deleteOne();
    removePhotos(room.slug); // ลบไฟล์ภาพถ่ายของห้องนี้ด้วย
    res.json({ message: `ลบห้อง ${room.name} เรียบร้อยแล้ว`, room });
  } catch (err) {
    handleError(res, err);
  }
});

// PUT /api/rooms/:id/image — เปลี่ยนภาพห้อง (admin)
// body: { image: "data:image/jpeg;base64,...." } (หน้าเว็บย่อภาพให้ก่อนส่ง)
router.put('/:id/image', requireAdmin, async (req, res) => {
  try {
    const room = await findRoom(req.params.id);
    if (!room) return res.status(404).json({ message: 'ไม่พบประเภทห้องนี้' });

    const match = /^data:image\/(jpeg|png|webp);base64,(.+)$/.exec(String(req.body.image || ''));
    if (!match) return res.status(400).json({ message: 'รองรับเฉพาะไฟล์ภาพ JPG, PNG หรือ WebP' });
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 5 * 1024 * 1024) return res.status(400).json({ message: 'ไฟล์ภาพต้องมีขนาดไม่เกิน 5 MB' });

    removePhotos(room.slug); // ลบภาพถ่ายเดิมก่อนบันทึกภาพใหม่
    const ext = match[1] === 'jpeg' ? '.jpg' : `.${match[1]}`;
    fs.writeFileSync(path.join(ROOM_IMAGE_DIR, room.slug + ext), buffer);

    res.json({ message: 'เปลี่ยนภาพห้องเรียบร้อยแล้ว', image: `images/rooms/${room.slug}` });
  } catch (err) {
    handleError(res, err);
  }
});

module.exports = router;
