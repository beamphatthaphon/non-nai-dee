# ภาพเหมือนจริงจาก AI สำหรับ Non Nai Dee

เว็บรองรับภาพถ่ายจาก AI แล้ว แค่สร้างภาพแล้ววางไฟล์ตามชื่อด้านล่าง **ไม่ต้องแก้โค้ดและไม่ต้อง seed ใหม่**
ถ้ายังไม่มีภาพถ่ายของห้องไหน เว็บจะแสดงภาพประกอบ `.svg` ของห้องนั้นแทนอัตโนมัติ

## ขั้นตอน

1. เปิดเครื่องมือสร้างภาพ AI ที่ใช้ได้ เช่น ChatGPT (สร้างภาพ), Google Gemini, Microsoft Designer / Bing Image Creator, Adobe Firefly หรือ Midjourney
2. คัดลอก prompt ของแต่ละภาพด้านล่าง (ภาษาอังกฤษจะได้ผลดีที่สุด) วางแล้วสร้างภาพ
3. ดาวน์โหลดภาพ ตั้งชื่อไฟล์ตามตาราง แล้ววางในโฟลเดอร์ที่กำหนด
4. รีเฟรชหน้าเว็บ (ถ้ายังเห็นภาพเดิมให้กด Ctrl+Shift+R / Cmd+Shift+R)

รองรับไฟล์ `.jpg` `.jpeg` `.webp` `.png` ถ้ามีหลายไฟล์ชื่อเดียวกัน ระบบเลือกตามลำดับนี้ (`.jpg` ก่อน)
แนะนำขนาดภาพแนวนอน **4:3 (เช่น 1600×1200)** และบีบอัดให้ไม่เกิน ~400 KB ต่อภาพ (เช่นด้วย squoosh.app) เพื่อให้เว็บโหลดเร็ว

## รายการไฟล์ที่ต้องสร้าง

| ภาพ | ชื่อไฟล์ | วางที่ |
|---|---|---|
| ภาพหน้าแรก (Hero) | `hero.jpg` (แนะนำ 16:9 เช่น 1920×1080) | `public/images/` |
| สระว่ายน้ำ | `pool.jpg` | `public/images/` |
| ห้องอาหาร Talay | `dining-restaurant.jpg` | `public/images/` |
| Horizon Pool Bar | `dining-bar.jpg` | `public/images/` |
| Nai Spa | `spa.jpg` | `public/images/` |
| ทัวร์เกาะ (เรือหางยาว) | `experience-islands.jpg` | `public/images/` |
| คลาสทำอาหารไทย | `experience-cooking.jpg` | `public/images/` |
| Garden Nest | `garden-nest.jpg` | `public/images/rooms/` |
| Coral Twin | `coral-twin.jpg` | `public/images/rooms/` |
| Lagoon Pool Access | `lagoon-pool-access.jpg` | `public/images/rooms/` |
| Andaman Sea View | `andaman-sea-view.jpg` | `public/images/rooms/` |
| Longtail Family Suite | `longtail-family-suite.jpg` | `public/images/rooms/` |
| Honeymoon Plunge Suite | `honeymoon-plunge-suite.jpg` | `public/images/rooms/` |
| Sunset Beach Villa | `sunset-beach-villa.jpg` | `public/images/rooms/` |
| Grand Family Pool Villa | `grand-family-pool-villa.jpg` | `public/images/rooms/` |
| Railay Sky Penthouse | `railay-sky-penthouse.jpg` | `public/images/rooms/` |

## สไตล์ร่วม (ต่อท้ายทุก prompt เพื่อให้ภาพทั้งเว็บเป็นชุดเดียวกัน)

```
photorealistic architectural and interior photography, shot on a full-frame camera with a 24mm lens, soft natural daylight, minimal tropical style, warm sand and sea-teal color palette, rattan, light teak wood, white linen, clean uncluttered composition, boutique beach resort in Ao Nang, Krabi, Thailand, no people, no text, no logos, 4:3 landscape
```

## Prompt ห้องพัก

### Garden Nest — `garden-nest.jpg`
```
A cozy boutique hotel bedroom nestled in a tropical garden, king bed with a hand-woven rattan headboard, rattan pendant lamp, large window framing monstera leaves and palm fronds, green linen throw on white bedding, teak floor with a round jute rug, potted plant in the corner
```

### Coral Twin — `coral-twin.jpg`
```
A bright twin hotel room with two single beds side by side, coral-colored throws on white linen, two brass reading lamps, a long teak desk under a window overlooking a turquoise swimming pool, snorkel masks and fins hanging neatly on wooden wall hooks, sandy beige walls
```

### Lagoon Pool Access — `lagoon-pool-access.jpg`
```
A hotel room with floor-to-ceiling sliding glass doors opening directly onto a turquoise lagoon pool, white daybed with coral and teal cushions on a teak deck at the water's edge, infinity pool blending into the Andaman sea with limestone karst islands on the horizon, king bed with an upholstered sand-colored headboard
```

### Andaman Sea View — `andaman-sea-view.jpg`
```
A serene sea-view hotel room with a full-width glass window overlooking the Andaman sea and limestone karst islands, freestanding white bathtub beside the window, rattan egg chair with a teal cushion, a fresh coconut on a small side table, a traditional Thai longtail boat on the calm water, late afternoon golden light
```

### Longtail Family Suite — `longtail-family-suite.jpg`
```
A playful family hotel suite with a children's bunk bed built in the shape of a traditional Thai longtail boat, colorful ribbon garlands tied at the boat's prow, a king bed for parents on the other side, round porthole window with a sea view, beach ball on a soft woven rug, warm wood and white linen
```

### Honeymoon Plunge Suite — `honeymoon-plunge-suite.jpg`
```
A romantic honeymoon hotel suite with a teak four-poster king bed draped in sheer white curtains, red flower petals arranged in a heart on the bed, open glass doors leading to a private terrace with a small plunge pool overlooking the Andaman sea at sunset, two glasses of sparkling wine by the pool
```

### Sunset Beach Villa — `sunset-beach-villa.jpg`
```
A private beachfront villa with a steep traditional Thai-style roof on the sand of Ao Nang beach, private swimming pool in front, two white sun loungers, a leaning coconut palm, the sun setting into the Andaman sea behind limestone karst islands, warm orange and peach sky, glowing interior lights
```

### Grand Family Pool Villa — `grand-family-pool-villa.jpg`
```
A large two-wing beachfront family villa with steep Thai-style roofs, a 12-meter private swimming pool and a separate shallow kids' pool with an inflatable ring, an outdoor teak dining table for six on the deck, white sun loungers, coconut palms, white sand beach and turquoise sea behind, bright midday light
```

### Railay Sky Penthouse — `railay-sky-penthouse.jpg`
```
A rooftop penthouse terrace at dusk with a round private jacuzzi, glass railing, teak deck, white lounge chairs, warm string lights overhead, dramatic Railay limestone cliffs rising from the sea, purple and peach twilight sky, two glasses of sparkling wine beside the tub
```

## Prompt ภาพหน้าเว็บ

### Hero — `hero.jpg` (16:9)
```
Wide panoramic view of a minimal beachfront resort infinity pool merging with the turquoise Andaman sea at Ao Nang, Krabi, limestone karst islands on the horizon, white umbrellas and sun loungers on a sand-colored stone deck, coconut palms framing both sides, calm clear morning light, empty space in the lower left for text, 16:9
```

### Pool — `pool.jpg`
```
A large resort infinity pool in front of low pavilions with steep traditional Thai-style roofs, white and coral umbrellas, sun loungers on a light stone deck, coconut palms, clear blue sky, calm and minimal
```

## เคล็ดลับ

- ถ้าภาพที่ได้มีคนหรือตัวหนังสือ ให้สร้างใหม่ หรือเพิ่มคำว่า `no people, no text`
- ให้ทุกภาพใช้สไตล์ร่วมเดียวกัน เว็บจะดูเป็นแบรนด์เดียวกัน
- ภาพจาก AI ควรระบุในงานนำเสนอว่า "ภาพประกอบสร้างด้วย AI" เพราะไม่ใช่ภาพถ่ายของโรงแรมจริง
