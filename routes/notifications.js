// REST API การแจ้งเตือน: /api/notifications (ผู้ใช้เห็นเฉพาะการแจ้งเตือนของตัวเอง)
const express = require('express');
const mongoose = require('mongoose');
const Notification = require('../models/Notification');
const { requireAuth } = require('../utils/auth');

const router = express.Router();
router.use(requireAuth);

// GET /api/notifications — การแจ้งเตือนล่าสุด 20 รายการ + จำนวนที่ยังไม่อ่าน
router.get('/', async (req, res) => {
  try {
    const [notifications, unread] = await Promise.all([
      Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(20),
      Notification.countDocuments({ user: req.user._id, read: false }),
    ]);
    res.json({ unread, notifications });
  } catch (err) {
    res.status(500).json({ message: 'โหลดการแจ้งเตือนไม่สำเร็จ', error: err.message });
  }
});

// PUT /api/notifications/read-all — ทำเครื่องหมายว่าอ่านแล้วทั้งหมด
router.put('/read-all', async (req, res) => {
  try {
    const result = await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
    res.json({ message: 'อ่านการแจ้งเตือนทั้งหมดแล้ว', updated: result.modifiedCount });
  } catch (err) {
    res.status(500).json({ message: 'อัปเดตการแจ้งเตือนไม่สำเร็จ', error: err.message });
  }
});

// PUT /api/notifications/:id/read — อ่านการแจ้งเตือน 1 รายการ
router.put('/:id/read', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'ไม่พบการแจ้งเตือนนี้' });
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { read: true },
      { new: true }
    );
    if (!notification) return res.status(404).json({ message: 'ไม่พบการแจ้งเตือนนี้' });
    res.json(notification);
  } catch (err) {
    res.status(500).json({ message: 'อัปเดตการแจ้งเตือนไม่สำเร็จ', error: err.message });
  }
});

module.exports = router;
