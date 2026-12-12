// บัญชีผู้ดูแลระบบเริ่มต้น (สร้างให้อัตโนมัติตอนเปิดเซิร์ฟเวอร์ ถ้ายังไม่มีแอดมินในระบบ)
// เปลี่ยนได้ด้วยตัวแปร ADMIN_EMAIL และ ADMIN_PASSWORD ก่อนรันครั้งแรก
// ⚠️ บัญชีนี้ใช้สำหรับทดสอบโปรเจกต์ ถ้านำขึ้นออนไลน์จริงต้องเปลี่ยนรหัสผ่าน
module.exports = {
  name: 'ผู้ดูแลระบบ Non Nai Dee',
  email: process.env.ADMIN_EMAIL || 'admin@nonnaidee.com',
  phone: '0750000000',
  password: process.env.ADMIN_PASSWORD || 'nonnaidee-cai68',
};
