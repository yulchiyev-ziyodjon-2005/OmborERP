# SPECIFICATION.md — OmborERP (Mini-WMS) Platformasi

## 1. Loyiha haqida umumiy ma’lumot
- **Loyiha nomi:** OmborERP — Ombor va materiallar zaxirasini boshqarish tizimi (Mini-WMS)
- **Maqsad:** ERP tizimlarida ombor boshqaruvi, zaxiralarni ABC-tahlil asosida tasniflash, minimal zaxira nuqtasi (`Reorder Point`) nazorati hamda avtomatik xarid rejasini shakllantirish jarayonlarini namoyish etuvchi MVP veb-platforma.
- **Interfeys tili:** O‘zbek tili (Lotin alifbosida). Barcha tugmalar, jadvallar, xabarlar, grafik nomlari va demo ma’lumotlar sof o‘zbek tilida bo‘lishi shart.

---

## 2. Texnologik stek va Arxitektura (Single-Service Build)
Loyiha yagona servis sifatida yig‘iladi (CORS muammolarisiz va bepul hostinglarga — Render.com, Hugging Face Spaces — bir klikda joylashtirish uchun qulay):
- **Backend:** Python 3.11+, FastAPI, SQLModel (SQLAlchemy), Pydantic v2, Uvicorn.
- **Ma’lumotlar bazasi:** SQLite (`backend/wms.db`). Ilova ishga tushganda baza bo‘sh bo‘lsa, avtomatik ravishda `seed_demo_data()` ishga tushib, boshlang‘ich ma’lumotlarni yaratadi.
- **Frontend:** React 18+, Vite, TypeScript (yoki JSX), Tailwind CSS, `lucide-react` (faqat Lucide ikonkalari), `recharts` (diagrammalar uchun).
- **Statik fayllarni uzatish:** `frontend` build qilinganda (`npm run build`), hosil bo‘lgan `frontend/dist` papkasi FastAPI `StaticFiles` orqali `/` yo‘lida uzatiladi (SPA fallback bilan).

---

## 3. Loyiha papka tuzilmasi
```text
Mini-WMS/
├── SPECIFICATION.md
├── requirements.txt
├── render.yaml
├── Dockerfile
├── backend/
│   ├── main.py              # FastAPI ilovasi, API routerlar va StaticFiles
│   ├── database.py          # SQLite ulanishi va session boshqaruvi
│   ├── models.py            # SQLModel jadvallari va Pydantic sxemalar
│   ├── services.py          # ABC-tahlil, Reorder Point va Xarid rejasi algoritmlari
│   └── seed_data.py         # 15 ta o‘zbekcha material va 25 ta tarixiy tranzaksiya
└── frontend/
    ├── package.json
    ├── vite.config.ts
    └── src/
        ├── App.tsx
        ├── api/client.ts
        ├── components/
        │   ├── Navbar.tsx
        │   ├── KpiCards.tsx
        │   ├── AbcChart.tsx
        │   ├── StockMovementChart.tsx
        │   ├── TransactionModal.tsx
        │   └── ItemModal.tsx
        └── pages/
            ├── DashboardPage.tsx
            ├── InventoryPage.tsx
            ├── TransactionsPage.tsx
            └── ProcurementPage.tsx
```

---

## 4. Ma’lumotlar bazasi sxemasi (`backend/models.py`)

### 4.1. `Item` (Ombor materiallari va mahsulotlari)
| Maydon | Turi | Tavsif |
| :--- | :--- | :--- |
| `id` | `int` (PK) | Unikal identifikator |
| `sku` | `str` (Unique) | Artikul kodi (masalan: `MAT-001`) |
| `name` | `str` | Material yoki mahsulot nomi |
| `category` | `str` | Toifa (`Xomashyo`, `Butlovchi qismlar`, `Qadoqlash`, `Tayyor mahsulot`) |
| `unit` | `str` | O‘lchov birligi (`kg`, `dona`, `metr`, `litr`, `list`) |
| `current_stock` | `float` | Ombordagi joriy qoldiq |
| `min_stock` | `float` | Minimal zaxira nuqtasi (`Reorder Point`) |
| `safety_stock` | `float` | Xavfsizlik zaxirasi (`Safety Stock`) |
| `unit_price` | `float` | Birlik narxi (so‘mda — UZS) |
| `annual_usage_qty` | `float` | Yillik/davriy sarf hajmi (ABC-tahlil hisobi uchun) |
| `abc_class` | `str` | Avtomatik hisoblanadigan toifa (`A`, `B`, `C`) |
| `supplier_name` | `str` | Asosiy yetkazib beruvchi korxona nomi |
| `lead_time_days` | `int` | Yetkazib berish muddati (kunlarda, masalan 2–7 kun) |
| `updated_at` | `datetime` | Oxirgi yangilangan vaqt |

### 4.2. `StockTransaction` (Kirim-chiqim jurnali)
| Maydon | Turi | Tavsif |
| :--- | :--- | :--- |
| `id` | `int` (PK) | Tranzaksiya ID |
| `item_id` | `int` (FK) | `Item.id` ga bog‘lanish |
| `type` | `str` | `IN` (Kirim), `OUT` (Chiqim), `ADJUST` (Inventarizatsiya) |
| `quantity` | `float` | Miqdor (musbat son) |
| `unit_price` | `float` | Tranzaksiya vaqtidagi birlik narxi |
| `reference_doc` | `str` | Hujjat raqami (masalan: `KIR-2026-012`, `CHQ-2026-045`) |
| `note` | `str` | Izoh (masalan: *"1-sex ishlab chiqarishiga berildi"*) |
| `created_at` | `datetime` | Sana va vaqt |

---

## 5. ERP Biznes mantiq va Algoritmlar (`backend/services.py`)

1. **ABC-tahlil (Pareto 80/15/5 qoidasi) — `recalculate_abc_classification()`:**
   - Har bir material uchun yillik/davriy iste’mol qiymati hisoblanadi: $V_i = \text{annual\_usage\_qty}_i \times \text{unit\_price}_i$.
   - Materiallar $V_i$ bo‘yicha kamayish tartibida saralanadi va umumiy qiymatdagi kumulyativ (jamlanma) ulushi foizda topiladi:
     - **A toifa (0% – 80%):** Yuqori qiymatli, qat’iy nazorat talab qiluvchi strategik zaxiralar.
     - **B toifa (80% – 95%):** O‘rtacha qiymatli va davriy nazorat qilinadigan zaxiralar.
     - **C toifa (95% – 100%):** Arzon, ommaviy va soddalashtirilgan nazoratdagi zaxiralar.
   - Har safar yangi material qo‘shilganda, tahrirlanganda yoki o‘chirilganda ABC toifalari avtomatik qayta hisoblanadi.

2. **Zaxira holati (`stock_status`):**
   - `CRITICAL` (**Kritik**): `current_stock <= min_stock`
   - `LOW` (**Kam qoldi**): `min_stock < current_stock <= min_stock * 1.25`
   - `NORMAL` (**Me’yorda**): `current_stock > min_stock * 1.25`

3. **Avtomatik xarid rejasi (`get_procurement_plan()`):**
   - `current_stock <= min_stock * 1.25` shartiga tushgan barcha materiallar ro‘yxatga olinadi.
   - Tavsiya etilgan buyurtma miqdori: `recommended_qty = round(max((min_stock * 2) - current_stock, safety_stock), 1)`.
   - Taxminiy xarajat: `estimated_cost = recommended_qty * unit_price`.

4. **Tranzaksiya yaxlitligi:**
   - `IN`: `current_stock += quantity`
   - `OUT`: Agar `current_stock < quantity` bo‘lsa, `400 Bad Request` qaytariladi (*"Xatolik: Omborda yetarli zaxira mavjud emas!"*). Aks holda `current_stock -= quantity`.
   - `ADJUST`: `current_stock = quantity` etib belgilanadi.

---

## 6. REST API Endpointlar (`backend/main.py`)
- `GET /api/dashboard` — Umumiy KPI ko‘rsatkichlar (jami ombor qiymati UZS, jami SKU soni, kritik pozitsiyalar soni, oylik aylanma ko‘rsatkichi), ABC taqsimoti (soni va qiymati bo‘yicha), oxirgi 10 kunlik kirim/chiqim statistikasi, so‘nggi 5 ta tranzaksiya.
- `GET /api/items` — Materiallar ro‘yxati (`search`, `category`, `abc_class`, `status` query parametrlari bilan).
- `POST /api/items` — Yangi material yaratish.
- `PUT /api/items/{id}` — Materialni tahrirlash.
- `DELETE /api/items/{id}` — Materialni o‘chirish.
- `GET /api/transactions` — Kirim-chiqim jurnali (`type`, `item_id` filtrlari bilan).
- `POST /api/transactions` — Yangi kirim (`IN`), chiqim (`OUT`) yoki inventarizatsiya (`ADJUST`) qayd etish.
- `GET /api/procurement` — Avtomatik shakllantirilgan xarid rejasi jadvali va umumiy buyurtma summasi.
- `POST /api/procurement/order/{item_id}` — Tanlangan material uchun tavsiya etilgan miqdorni bir klikda kirim (`IN`) sifatida qabul qilish (jonli taqdimotda jarayon siklini ko‘rsatish uchun).
- `POST /api/demo/reset` — Bazani tozalab, `seed_demo_data()` ni qayta ishga tushirish.

---

## 7. Boshlang‘ich Demo Ma’lumotlar (`backend/seed_data.py`)
O‘zbekistondagi ishlab chiqarish korxonasi (mebel va metall-konstruksiya ishlab chiqarish) misolida **15 ta realistik material** yaratilsin (kamida 4 tasi `CRITICAL`, 3 tasi `LOW`, 8 tasi `NORMAL` holatda bo‘lishi kerak):
1. `MAT-001` | Laminatlangan MDF list 18mm | Xomashyo | `list` | Qoldiq: 18 | Min: 25 | Xavfsizlik: 10 | Narx: 340,000 | Yillik sarf: 1,200 | Yetkazuvchi: *"Farg‘ona Yog‘och Savdo"*
2. `MAT-002` | Alyuminiy profil 60x40 (6m) | Xomashyo | `dona` | Qoldiq: 12 | Min: 20 | Xavfsizlik: 8 | Narx: 285,000 | Yillik sarf: 950 | Yetkazuvchi: *"Toshkent Metall Prokat"*
3. `MAT-003` | PUR sanoat yelimi (20kg) | Xomashyo | `kg` | Qoldiq: 45 | Min: 40 | Xavfsizlik: 15 | Narx: 95,000 | Yillik sarf: 1,800 | Yetkazuvchi: *"Kimyo-Plast Servis"*
4. `MAT-004` | Gidravlik eshik petlyasi | Butlovchi qismlar | `dona` | Qoldiq: 650 | Min: 200 | Xavfsizlik: 80 | Narx: 14,500 | Yillik sarf: 6,000 | Yetkazuvchi: *"Furnitura Plus"*
5. `MAT-005` | Teleskopik yo‘naltirgich (500mm) | Butlovchi qismlar | `juft` | Qoldiq: 35 | Min: 50 | Xavfsizlik: 20 | Narx: 32,000 | Yillik sarf: 2,400 | Yetkazuvchi: *"Furnitura Plus"*
6. `MAT-006` | PVX qirra tasmasi 2mm | Xomashyo | `metr` | Qoldiq: 1,400 | Min: 500 | Xavfsizlik: 200 | Narx: 4,200 | Yillik sarf: 15,000 | Yetkazuvchi: *"Farg‘ona Yog‘och Savdo"*
7. `MAT-007` | Kukunli bo‘yoq (RAL 7016) | Xomashyo | `kg` | Qoldiq: 14 | Min: 30 | Xavfsizlik: 12 | Narx: 78,000 | Yillik sarf: 800 | Yetkazuvchi: *"O‘zBo‘yoq Sanoat"*
8. `MAT-008` | 5-qatlamli gofrokarton quti | Qadoqlash | `dona` | Qoldiq: 320 | Min: 150 | Xavfsizlik: 50 | Narx: 11,000 | Yillik sarf: 4,500 | Yetkazuvchi: *"Vodiy Qadoq"*
9. `MAT-009` | Streych plyonka (500mm, 2.2kg) | Qadoqlash | `rulon` | Qoldiq: 22 | Min: 20 | Xavfsizlik: 8 | Narx: 68,000 | Yillik sarf: 400 | Yetkazuvchi: *"Vodiy Qadoq"*
10. `MAT-010` | Konfirmat vint 7x50mm | Butlovchi qismlar | `dona` | Qoldiq: 8,500 | Min: 3,000 | Xavfsizlik: 1,000 | Narx: 180 | Yillik sarf: 60,000 | Yetkazuvchi: *"Metiz Markaz"*
11. `MAT-011` | Metall tutqich (mat qora) | Butlovchi qismlar | `dona` | Qoldiq: 280 | Min: 120 | Xavfsizlik: 40 | Narx: 18,500 | Yillik sarf: 3,200 | Yetkazuvchi: *"Furnitura Plus"*
12. `MAT-012` | Qadoqlash skotchi (48mm) | Qadoqlash | `dona` | Qoldiq: 95 | Min: 40 | Xavfsizlik: 15 | Narx: 9,500 | Yillik sarf: 1,100 | Yetkazuvchi: *"Vodiy Qadoq"*
13. `MAT-013` | Tayyor ofis stoli (LOFT-140) | Tayyor mahsulot | `dona` | Qoldiq: 14 | Min: 10 | Xavfsizlik: 4 | Narx: 1,450,000 | Yillik sarf: 320 | Yetkazuvchi: *"Ichki ishlab chiqarish"*
14. `MAT-014` | Tayyor hujjatlar shkafi (SHK-02) | Tayyor mahsulot | `dona` | Qoldiq: 6 | Min: 8 | Xavfsizlik: 3 | Narx: 1,850,000 | Yillik sarf: 210 | Yetkazuvchi: *"Ichki ishlab chiqarish"*
15. `MAT-015` | Yumshoq burchak himoyachi | Qadoqlash | `dona` | Qoldiq: 1,200 | Min: 400 | Xavfsizlik: 150 | Narx: 650 | Yillik sarf: 12,000 | Yetkazuvchi: *"Vodiy Qadoq"*

Shuningdek, oxirgi 10 kunlik sanalar bilan **25 ta turli `IN` va `OUT` tranzaksiya** tarixi oldindan yozilsin (Dashboard grafigi to‘la ko‘rinishi uchun).

---

## 8. UI/UX Dizayn Qoidalari (Minimalist Korporativ Uslub)
- **Rang palitrasi:** Yorug‘ va yuqori kontrastli korporativ dizayn (proyektorda va taqdimot slaydlarida tiniq ko‘rinishi uchun). Asosiy fon `#F8FAFC`, kartochkalar `#FFFFFF` (`1px solid #E2E8F0` chegara bilan), asosiy aksent `#1D4ED8` (to‘q ko‘k), matn `#0F172A`. Neon gradientlar ishlatilmasin.
- **Holat indikatorlari (Badges):**
  - `NORMAL` → Yashil (`bg-emerald-50 text-emerald-700 border-emerald-200`) — *"Me’yorda"*
  - `LOW` → Sariq/Qahrabo (`bg-amber-50 text-amber-700 border-amber-200`) — *"Kam qoldi"*
  - `CRITICAL` → Qizil (`bg-rose-50 text-rose-700 border-rose-200`) — *"Kritik"*
  - ABC yorliqlari: `A` (ko‘k), `B` (binafsha/indigo), `C` (kulrang).
- **Raqamlar formati:** Barcha pul qiymatlari (`1 450 000 so‘m`) va miqdorlar `tabular-nums` shrift xususiyati bilan formatlansin.
- **Asosiy navigatsiya (4 ta bo‘lim):**
  1. **Boshqaruv paneli:** 4 ta KPI karta + ABC-tahlil diagrammasi (Bar/Pie Chart) + Kirim-Chiqim dinamikasi grafigi + Kritik zaxiralar tezkor ro‘yxati.
  2. **Ombor zaxiralari:** Qidiruv, Toifa va ABC bo‘yicha filtrlar, to‘liq jadval, *"Yangi material"* va har bir qatorda tezkor *"+ Kirim"* / *"- Chiqim"* tugmalari.
  3. **Kirim-Chiqim jurnali:** Barcha harakatlar tarixi va *"Yangi operatsiya"* modal oynasi.
  4. **Xarid rejasi (MRP/Procurement):** Minimal chegaradan tushgan materiallar jadvali, tavsiya etilgan buyurtma miqdori, umumiy byudjet summasi va *"Qabul qilish"* tugmasi.
- **Yuqori panel:** Tizim logotipi, kritik ogohlantirishlar soni ko‘rsatilgan qo‘ng‘iroqcha indikatori hamda o‘ng burchakda **"Demo holatga qaytarish"** tugmasi.

---

## 9. Ishga tushirish va Deploy ko‘rsatmalari
1. `requirements.txt` da `fastapi`, `uvicorn[standard]`, `sqlmodel`, `pydantic` ko‘rsatilsin.
2. `render.yaml` va `Dockerfile` tayyorlansin: build bosqichida `cd frontend && npm install && npm run build` bajarilsin, start bosqichida `uvicorn backend.main:app --host 0.0.0.0 --port $PORT` ishga tushsin.
3. Lokal ishga tushirish uchun oddiy `README.md` yozilsin.
