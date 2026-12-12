// REST API สมาชิก (สำหรับผู้ดูแลระบบ): /api/users
const express = require('express');
const User = require('../models/User');
const Booking = require('../models/Booking');
const { requireAdmin } = require('../utils/auth');

const router = express.Router();

// GET /api/users — รายชื่อสมาชิกทั้งหมด พร้อมจำนวนการจองของแต่ละคน
router.get('/', requireAdmin, async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    const counts = await Booking.aggregate([
      { $match: { user: { $ne: null } } },
      { $group: { _id: '$user', count: { $sum: 1 } } },
    ]);
    const countByUser = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
    res.json(users.map((u) => ({ ...u.toJSON(), bookingCount: countByUser[String(u._id)] || 0 })));
  } catch (err) {
    res.status(500).json({ message: 'โหลดรายชื่อสมาชิกไม่สำเร็จ', error: err.message });
  }
});

module.exports = router;
