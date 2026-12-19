# 🌊 Non Nai Dee Beachfront Resort — เว็บไซต์และระบบจองห้องพัก

เว็บไซต์ของ **Non Nai Dee Beachfront Resort** รีสอร์ทติดทะเลพร้อมสระว่ายน้ำอินฟินิตี้ขนาดใหญ่ ที่หาดอ่าวนาง จังหวัดกระบี่ (ชื่อมาจากคำถาม "นอนไหนดี")
เว็บไซต์ของโรงแรมเอง (จองตรงกับโรงแรม) สไตล์มินิมอล เรียบหรู มีห้องพักและวิลล่า 9 แบบที่ออกแบบเฉพาะ
ขั้นตอนการจอง: เลือกวันที่ → ดูห้องที่ว่าง → เข้าสู่ระบบ / สมัครสมาชิก → กรอกข้อมูล → ได้รหัสการจอง

Mini Project: Full Stack Web Development — Frontend + Backend + Database + GitHub

**ชื่อกลุ่ม:** Non Nai Dee Beachfront Resort

🌐 **เว็บไซต์ (ออนไลน์):** https://non-nai-dee.onrender.com

**GitHub:** https://github.com/beamphatthaphon/non-nai-dee

> เว็บออนไลน์ใช้ Render แบบฟรี ถ้าไม่มีคนเข้าราว 15 นาที เว็บจะหลับ การเปิดครั้งแรกอาจต้องรอ 30–60 วินาที

## เทคโนโลยีที่ใช้

| ส่วน | เทคโนโลยี |
|---|---|
| Frontend | HTML, CSS, Bootstrap 5.3 (Navbar, Grid, Form, Modal, Toast, Tabs), JavaScript + DOM |
| Backend | Node.js, Express (`express.static`, `req.body`, REST API, Path Parameter, middleware ตรวจสิทธิ์) |
| Database | MongoDB + Mongoose (Schema / Model) |

## ฟีเจอร์

**ลูกค้าทั่วไป**
- **หน้าแรก** (`index.html`) — Hero + ฟอร์มเช็คห้องว่าง, ห้องพักทุกแบบ (โหลดจาก API), สิ่งอำนวยความสะดวก, สิทธิพิเศษเมื่อจองตรง, แผนที่
- **หน้าห้องพักและวิลล่า** (`rooms.html`) — ห้องทั้ง 9 แบบพร้อมจุดเด่น, เช็ค **ห้องว่างจริงตามวันที่เลือก**, กรองตามประเภท (ห้องพัก / สวีท / วิลล่า)
- **หน้ารายละเอียดห้อง** (`room.html?slug=...`) — ข้อมูลเต็มของห้อง, กล่องเช็คห้องว่างและคำนวณราคา
- **ห้องอาหารและบาร์** (`dining.html`), **สปา** (`spa.html`), **กิจกรรม** (`experiences.html`), **ติดต่อเรา** (`contact.html` พร้อมแผนที่และคำถามที่พบบ่อย)
- **สมัครสมาชิก / เข้าสู่ระบบ** (`register.html`, `login.html`) — ตรวจสอบฟอร์มด้วย JavaScript, รหัสผ่านเข้ารหัสก่อนเก็บ

**สมาชิก** (ต้องเข้าสู่ระบบ)
- **จองห้องพัก** (`booking.html`) — เติมชื่อ อีเมล เบอร์โทรจากบัญชีให้อัตโนมัติ, สรุปราคาแบบ real-time
- **การจองของฉัน** (`bookings.html`) — เห็นเฉพาะการจองของตัวเอง แก้ไขหรือยกเลิกได้

**ผู้ดูแลระบบ (Admin)**
- **จัดการระบบ** (`admin.html`) — เพิ่ม / แก้ไข / ลบประเภทห้อง, อัปโหลดภาพห้อง, ดูรายชื่อสมาชิก, สถิติภาพรวม
- **จัดการการจอง** (`bookings.html`) — เห็นทุกการจอง, ค้นหา, เปลี่ยนสถานะ (เช็คอิน / เข้าพักเสร็จสิ้น), ลบ

**การแจ้งเตือน** (กระดิ่ง 🔔 บน Navbar + เด้งขึ้นมุมขวาบน)
- ลูกค้าจองใหม่ / แก้ไข / ยกเลิก → แจ้งเตือนแอดมิน
- โรงแรมเปลี่ยนสถานะ (เช็คอิน, เข้าพักเสร็จสิ้น, ยกเลิก) / แก้ไข / ลบการจอง → แจ้งเตือนลูกค้าเจ้าของการจอง
- เก็บใน MongoDB (ไม่หายแม้ปิดเว็บ) หน้าเว็บตรวจทุก 10 วินาที และรีเฟรชรายการจองให้อัตโนมัติเมื่อมีการแจ้งเตือนใหม่

**ระบบหลังบ้าน**
- เช็คห้องว่าง ไม่ให้จองเกินจำนวนห้องที่มี และ **คำนวณราคาเอง** (ไม่เชื่อราคาจากหน้าเว็บ)
- ลบห้องไม่ได้ถ้ายังมีการจองที่กำลังจะมาถึง
- สร้างรหัสการจองอัตโนมัติ เช่น `NND-4K7Q2M`

> ระบบสมาชิกเป็นส่วนที่เพิ่มเติมจากโจทย์ (โจทย์ไม่บังคับ) ใช้โมดูล `crypto` ของ Node.js เข้ารหัสรหัสผ่าน จึงไม่ต้องติดตั้งแพ็กเกจเพิ่ม

## บัญชีสำหรับทดสอบ

สร้างให้อัตโนมัติเมื่อรัน `npm run seed` (บัญชีแอดมินจะถูกสร้างตอนเปิดเซิร์ฟเวอร์ครั้งแรกด้วย ถ้ายังไม่มี)

| บทบาท | อีเมล | รหัสผ่าน |
|---|---|---|
| ผู้ดูแลระบบ | `admin@nonnaidee.com` | `nonnaidee-cai68` (กำหนดใน `data/admin.js`) |
| สมาชิก | `somchai@example.com` | `example1234` |
| สมาชิก | `anna.schmidt@example.com` | `example1234` |

> ⚠️ เป็นรหัสผ่านสำหรับทดสอบเท่านั้น ถ้านำขึ้นออนไลน์จริงให้เปลี่ยนผ่านตัวแปร `ADMIN_EMAIL` / `ADMIN_PASSWORD`

## ข้อมูลหลัก: Booking (การจอง)

| ฟิลด์ | ชนิด | คำอธิบาย |
|---|---|---|
| `bookingCode` | String | รหัสการจอง (สร้างอัตโนมัติ) |
| `user` | ObjectId → User | สมาชิกที่จอง |
| `room` | ObjectId → Room | ประเภทห้องที่จอง |
| `guestName` | String | ชื่อผู้เข้าพัก (บังคับ) |
| `email` | String | อีเมล (บังคับ, ตรวจรูปแบบ) |
| `phone` | String | เบอร์โทร 9–10 หลัก ขึ้นต้นด้วย 0 |
| `checkIn` / `checkOut` | Date | วันเช็คอิน / เช็คเอาท์ |
| `guests` | Number | จำนวนผู้เข้าพัก |
| `rooms` | Number | จำนวนห้อง |
| `nights` | Number | จำนวนคืน (คำนวณอัตโนมัติ) |
| `totalPrice` | Number | ราคารวม (คำนวณอัตโนมัติ) |
| `specialRequest` | String | คำขอพิเศษ |
| `status` | String | `confirmed`, `checked-in`, `completed`, `cancelled` |

ข้อมูลเสริม
- **Room** — ประเภทห้อง (ชื่อ, คำโปรย, คำอธิบาย, ราคา, จำนวนห้อง, ผู้เข้าพักสูงสุด, ขนาด, เตียง, วิว, จุดเด่น, สิ่งอำนวยความสะดวก, ภาพ) — แอดมิน CRUD ได้
- **User** — สมาชิก (ชื่อ, อีเมล, เบอร์โทร, รหัสผ่านที่เข้ารหัสแล้ว, บทบาท `member` / `admin`)
- **Session** — token การเข้าสู่ระบบ (หมดอายุใน 7 วัน)
- **Notification** — การแจ้งเตือน (ผู้รับ, ประเภท, หัวข้อ, ข้อความ, การจองที่เกี่ยวข้อง, อ่านแล้วหรือยัง) เก็บ 30 วัน

| ห้อง | แนวคิด | ราคา/คืน |
|---|---|---|
| Garden Nest | ความสงบกลางสวนเขตร้อน | ฿2,400 |
| Coral Twin | เรียบง่าย สำหรับสองเพื่อนร่วมทาง | ฿2,800 |
| Lagoon Pool Access | จากเตียงสู่สายน้ำ ในก้าวเดียว | ฿3,600 |
| Andaman Sea View | ทะเลอันดามัน ในกรอบหน้าต่าง | ฿4,200 |
| Longtail Family Suite | ความอบอุ่น สำหรับทั้งครอบครัว | ฿5,900 |
| Honeymoon Plunge Suite | ช่วงเวลาส่วนตัว สำหรับสองคน | ฿7,900 |
| Sunset Beach Villa | วิลล่าริมหาด ณ เวลาอาทิตย์อัสดง | ฿9,800 |
| Grand Family Pool Villa | วิลล่าสองห้องนอน ริมทะเล | ฿13,900 |
| Railay Sky Penthouse | เหนือทุกสิ่ง ใต้แสงดาว | ฿16,500 |

**ภาพ:** ภาพเหมือนจริงทั้งหมด (ห้องพัก ห้องอาหาร สปา กิจกรรม) สร้างด้วย AI จาก Google Gemini — ไม่ใช่ภาพถ่ายของโรงแรมจริง แอดมินเปลี่ยนภาพได้จากหน้า `admin.html` หรือวางไฟล์ชื่อตาม slug ของห้อง (เช่น `garden-nest.jpg`) ไว้ใน `public/images/rooms/` ระบบจะใช้ภาพนั้นให้อัตโนมัติ (prompt ที่ใช้สร้างภาพอยู่ที่ [`docs/ai-image-prompts.md`](docs/ai-image-prompts.md))

**Navbar และ Footer** อยู่ที่เดียวใน `public/js/common.js` (ฟังก์ชัน `renderLayout`) ทุกหน้ามีแค่ `<div id="siteHeader">` และ `<div id="siteFooter">` จึงแก้เมนูหรือข้อมูลติดต่อครั้งเดียวได้ทุกหน้า

## วิธีติดตั้งและรัน

### 1. สิ่งที่ต้องมี
- [Node.js](https://nodejs.org/) เวอร์ชัน 20.12 ขึ้นไป (แนะนำ 22 LTS)
- ฐานข้อมูล MongoDB — ทีมใช้ **MongoDB Atlas** (คลาวด์ ฟรี) ร่วมกัน ไม่ต้องติดตั้ง MongoDB ในเครื่อง

### 2. ติดตั้ง
```bash
git clone https://github.com/beamphatthaphon/non-nai-dee.git
cd "Non nai dee"
npm install
```

### 3. ตั้งค่าฐานข้อมูล (ไฟล์ `.env`)
คัดลอกไฟล์ตัวอย่างเป็น `.env` แล้วใส่ connection string ของ MongoDB Atlas (ขอจากหัวหน้าทีมในแชทกลุ่ม)
```bash
cp .env.example .env
```
```
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/nonnaidee?retryWrites=true&w=majority
```
- ไฟล์ `.env` มีรหัสผ่าน จึงอยู่ใน `.gitignore` และ**ไม่ขึ้น GitHub**
- `server.js` และ `seed.js` อ่านไฟล์นี้เองด้วย `process.loadEnvFile()` ของ Node.js (ไม่ต้องติดตั้ง dotenv)
- ถ้าไม่มีไฟล์ `.env` ระบบจะใช้ MongoDB ในเครื่องที่ `mongodb://127.0.0.1:27017/nonnaidee` แทน

### 4. ใส่ข้อมูลตัวอย่าง (ครั้งแรกครั้งเดียว — ห้องพัก 9 แบบ + บัญชีทดสอบ + การจอง 6 รายการ)
```bash
npm run seed
```
> ⚠️ ฐานข้อมูล Atlas ใช้ร่วมกันทั้งทีม การรัน seed จะ**ล้างการจองของทุกคน** ให้รันเฉพาะตอนตั้งค่าครั้งแรกหรือเมื่อตกลงกันแล้ว

### 5. รันเซิร์ฟเวอร์
```bash
npm start
```
เปิดเบราว์เซอร์ที่ **http://localhost:3000** · หน้าจอ Terminal จะบอกว่าต่อฐานข้อมูลที่ไหน เช่น `✅ เชื่อมต่อ MongoDB สำเร็จ (xxx.mongodb.net)`

### ตั้งค่า MongoDB Atlas (ทำครั้งเดียว โดยหัวหน้าทีม)
1. สมัคร / เข้าสู่ระบบที่ [cloud.mongodb.com](https://cloud.mongodb.com)
2. สร้าง Cluster แบบ **Free (M0)** เลือก region ใกล้ไทย เช่น Singapore
3. **Database Access** → สร้าง database user สำหรับโปรเจกต์นี้โดยเฉพาะ (ไม่ใช้รหัสผ่านที่ใช้ที่อื่น)
4. **Network Access** → Add IP Address → **Allow access from anywhere** (`0.0.0.0/0`) เพื่อให้ทุกคนในทีมต่อได้
5. **Connect** → Drivers → คัดลอก connection string แล้วเติม `/nonnaidee` หลัง `.mongodb.net`
6. ใส่ในไฟล์ `.env` ของตัวเอง แล้วส่งให้เพื่อนในทีมทางแชทกลุ่ม
7. ดูข้อมูลใน collection ได้ที่ **Browse Collections** ของ Atlas (ใช้แคปหน้าจอส่งงานได้)

## รายการ API

Base URL: `http://localhost:3000`
API ที่ต้องเข้าสู่ระบบ ให้ส่ง header `Authorization: Bearer <token>` (ได้ token จากการ login หรือสมัครสมาชิก)

### Auth (สมาชิก)

| Method | Endpoint | สิทธิ์ | คำอธิบาย |
|---|---|---|---|
| POST | `/api/auth/register` | ทุกคน | สมัครสมาชิก `{ name, email, phone, password }` → `{ token, user }` |
| POST | `/api/auth/login` | ทุกคน | เข้าสู่ระบบ `{ email, password }` → `{ token, user }` |
| GET | `/api/auth/me` | สมาชิก | ข้อมูลผู้ใช้ที่เข้าสู่ระบบอยู่ |
| POST | `/api/auth/logout` | สมาชิก | ออกจากระบบ |

### Bookings (ข้อมูลหลัก — CRUD ครบ)

| Method | Endpoint | สิทธิ์ | คำอธิบาย |
|---|---|---|---|
| GET | `/api/bookings` | สมาชิก | ดูการจอง (สมาชิกเห็นของตัวเอง แอดมินเห็นทั้งหมด) รองรับ `?q=คำค้น` และ `?status=confirmed` |
| GET | `/api/bookings/:id` | สมาชิก | ดูการจอง 1 รายการ |
| POST | `/api/bookings` | สมาชิก | สร้างการจองใหม่ |
| PUT | `/api/bookings/:id` | สมาชิก | แก้ไขการจอง (สมาชิกเปลี่ยนสถานะได้แค่ `cancelled` แอดมินเปลี่ยนได้ทุกสถานะ) |
| DELETE | `/api/bookings/:id` | แอดมิน | ลบการจอง |

### Rooms (ประเภทห้อง)

| Method | Endpoint | สิทธิ์ | คำอธิบาย |
|---|---|---|---|
| GET | `/api/rooms` | ทุกคน | ดูประเภทห้องทั้งหมด (ใส่ `?checkIn=YYYY-MM-DD&checkOut=YYYY-MM-DD` เพื่อดูจำนวนห้องว่าง) |
| GET | `/api/rooms/:id` | ทุกคน | ดูประเภทห้อง 1 แบบ (ใช้ `_id` หรือ `slug` เช่น `/api/rooms/longtail-family-suite`) |
| POST | `/api/rooms` | แอดมิน | เพิ่มประเภทห้อง |
| PUT | `/api/rooms/:id` | แอดมิน | แก้ไขข้อมูลห้อง |
| DELETE | `/api/rooms/:id` | แอดมิน | ลบประเภทห้อง (ลบไม่ได้ถ้ายังมีการจองที่กำลังจะมาถึง) |
| PUT | `/api/rooms/:id/image` | แอดมิน | เปลี่ยนภาพห้อง `{ image: "data:image/jpeg;base64,..." }` |

### Health (สถานะระบบ)

| Method | Endpoint | สิทธิ์ | คำอธิบาย |
|---|---|---|---|
| GET | `/api/health` | ทุกคน | ตรวจว่าเซิร์ฟเวอร์และฐานข้อมูลทำงานอยู่ `{ status, database, uptime, time }` (ใช้เป็น Health Check ของ Render ได้) |

### Notifications (การแจ้งเตือนของผู้ใช้ที่เข้าสู่ระบบ)

| Method | Endpoint | สิทธิ์ | คำอธิบาย |
|---|---|---|---|
| GET | `/api/notifications` | สมาชิก | การแจ้งเตือนล่าสุด 20 รายการ + จำนวนที่ยังไม่อ่าน `{ unread, notifications }` |
| PUT | `/api/notifications/:id/read` | สมาชิก | ทำเครื่องหมายว่าอ่านแล้ว 1 รายการ |
| PUT | `/api/notifications/read-all` | สมาชิก | อ่านทั้งหมด |

### Users

| Method | Endpoint | สิทธิ์ | คำอธิบาย |
|---|---|---|---|
| GET | `/api/users` | แอดมิน | รายชื่อสมาชิกทั้งหมด พร้อมจำนวนการจอง |

### ตัวอย่าง body สำหรับ POST `/api/bookings`
```json
{
  "room": "andaman-sea-view",
  "checkIn": "2026-12-24",
  "checkOut": "2026-12-27",
  "guests": 2,
  "rooms": 1,
  "guestName": "สมชาย ใจดี",
  "email": "somchai@example.com",
  "phone": "0812345678",
  "specialRequest": "ขอห้องชั้นสูง"
}
```
`room` ใส่ได้ทั้ง `_id` หรือ `slug` ของประเภทห้อง — เซิร์ฟเวอร์จะคำนวณ `nights` และ `totalPrice` ให้เอง

### รูปแบบ Error
```json
{ "message": "Andaman Sea View ว่างเพียง 1 ห้องในช่วงวันที่เลือก", "errors": ["..."] }
```
รหัสสถานะ: `400` ข้อมูลไม่ถูกต้อง · `401` ยังไม่เข้าสู่ระบบ · `403` ไม่มีสิทธิ์ · `404` ไม่พบข้อมูล · `409` ข้อมูลซ้ำ/ขัดแย้ง

ไฟล์ Postman อยู่ที่ [`postman/NonNaiDee.postman_collection.json`](postman/NonNaiDee.postman_collection.json) — Import แล้วกด **Login (admin)** หรือ **Login (member)** ก่อน ระบบจะเก็บ token ให้อัตโนมัติ

## โครงสร้างโปรเจกต์

```
Non nai dee/
├── server.js               # จุดเริ่มต้น: Express + เชื่อมต่อ MongoDB + สร้างแอดมินเริ่มต้น
├── seed.js                 # ใส่ข้อมูลตัวอย่าง (npm run seed)
├── models/
│   ├── Booking.js          # Schema การจอง (ข้อมูลหลัก)
│   ├── Room.js             # Schema ประเภทห้อง
│   ├── User.js             # Schema สมาชิก
│   ├── Session.js          # Schema การเข้าสู่ระบบ (token)
│   └── Notification.js     # Schema การแจ้งเตือน
├── routes/
│   ├── bookings.js         # /api/bookings (GET, POST, PUT, DELETE)
│   ├── rooms.js            # /api/rooms (GET ทุกคน · POST, PUT, DELETE แอดมิน)
│   ├── auth.js             # /api/auth (register, login, me, logout)
│   ├── users.js            # /api/users (แอดมิน)
│   └── notifications.js    # /api/notifications
├── utils/
│   ├── availability.js     # ฟังก์ชันวันที่และเช็คห้องว่าง
│   ├── auth.js             # เข้ารหัสรหัสผ่าน, สร้าง session, middleware requireAuth / requireAdmin
│   └── notify.js           # สร้างการแจ้งเตือนเมื่อการจองเปลี่ยนแปลง
├── data/
│   ├── rooms.js            # ข้อมูลประเภทห้องเริ่มต้น
│   └── admin.js            # บัญชีแอดมินเริ่มต้น
├── postman/                # Postman collection
├── docs/ai-image-prompts.md # prompt ที่ใช้สร้างภาพห้องด้วย AI
└── public/                 # หน้าเว็บ (ให้บริการด้วย express.static)
    ├── index.html          # หน้าแรก
    ├── rooms.html          # ห้องพักทั้งหมด + เช็คห้องว่าง
    ├── room.html           # รายละเอียดห้อง
    ├── booking.html        # ฟอร์มเพิ่ม/แก้ไขการจอง
    ├── bookings.html       # การจองของฉัน / จัดการการจอง
    ├── login.html          # เข้าสู่ระบบ
    ├── register.html       # สมัครสมาชิก
    ├── admin.html          # จัดการห้องพักและสมาชิก (แอดมิน)
    ├── dining.html         # ห้องอาหารและบาร์
    ├── spa.html            # สปาและเวลเนส
    ├── experiences.html    # กิจกรรม
    ├── contact.html        # ติดต่อเรา + FAQ
    ├── favicon.svg
    ├── css/style.css
    ├── images/             # ภาพ hero, สระว่ายน้ำ และห้องพักทุกแบบ
    └── js/                 # common.js (Navbar/Footer ที่ใช้ร่วมกัน, API, สมาชิก), home.js, rooms.js, room.js,
                            # booking-form.js, bookings.js, auth-pages.js, admin.js
```

## สมาชิกและหน้าที่

**ชื่อกลุ่ม: Non Nai Dee Beachfront Resort**

| ชื่อ–นามสกุล | รหัสนักศึกษา | หน้าที่ |
|---|---|---|
| ภัทรภณ ติ๊บประวงษ์ | 6840010058 | Frontend: หน้าแรก, หน้าห้องพัก, ห้องอาหาร, สปา, กิจกรรม, ติดต่อเรา, CSS/Bootstrap |
| ศดิศ ทองเนตร | 6840009971 | Frontend: ฟอร์มจอง, สมัครสมาชิก/เข้าสู่ระบบ, ตรวจสอบฟอร์มด้วย JavaScript/DOM |
| ธงชัย บุญแปง | 6840009955 | Backend: Express server, REST API, ระบบสมาชิกและสิทธิ์, ตรวจห้องว่าง, ระบบแจ้งเตือน |
| ปัญญา มิ่งเจริญ | 6840010848 | Database + Admin: Mongoose Schema/Model, หน้าจัดการระบบ, seed data, Postman, README |
