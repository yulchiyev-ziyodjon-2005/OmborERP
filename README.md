<div align="center">
  <img src="docs/logo.svg" alt="OmborERP logotipi" width="48" height="48" />
  <h1>OmborERP — Ombor va materiallar zaxirasini boshqarish tizimi (Mini-WMS)</h1>
  <p>
    <strong>“MRP va ERP tizimlari”</strong> fani doirasida ishlab chiqarish korxonalarida ombor zaxiralarini nazorat qilish, ABC-XYZ tahlili, <code>Reorder Point</code> hamda avtomatik xarid rejasini shakllantirish uchun yaratilgan zamonaviy veb-platforma.
  </p>

  <p>
    <img src="https://img.shields.io/badge/Python-3.11%2B-1D4ED8?style=flat-square&logo=python&logoColor=white" alt="Python 3.11+" />
    <img src="https://img.shields.io/badge/FastAPI-0.115%2B-059669?style=flat-square&logo=fastapi&logoColor=white" alt="FastAPI" />
    <img src="https://img.shields.io/badge/React-18%2B-2563EB?style=flat-square&logo=react&logoColor=white" alt="React 18+" />
    <img src="https://img.shields.io/badge/TypeScript-5.6-1D4ED8?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-0EA5E9?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/SQLite-SQLModel-0F172A?style=flat-square&logo=sqlite&logoColor=white" alt="SQLite" />
  </p>
</div>

---

## Loyiha haqida

**OmborERP (Mini-WMS)** — mebel va metall-konstruksiya ishlab chiqaruvchi korxona misolida ERP tizimlarining ombor va moddiy-texnik ta’minot modulini namoyish etuvchi yagona servisli (**Single-Service Build**) MVP platformadir.

Tizim real vaqt rejimida ombor qoldiqlarini kuzatadi, har bir material qo‘shilganda yoki tahrirlanganda **Pareto 80/15/5** qoidasiga ko‘ra **ABC** toifalarini avtomatik qayta hisoblaydi, minimal zaxira nuqtasi (`Reorder Point`) va xavfsizlik zaxirasi (`Safety Stock`) asosida materiallarni `NORMAL`, `LOW` va `CRITICAL` holatlariga ajratadi hamda avtomatik xarid rejasini tuzadi. Ilova bo‘sh baza bilan ishga tushganda avtomatik ravishda `seed_demo_data()` funksiyasini ishlatib, **15 ta o‘zbekcha material** va oxirgi 10 kunlik **25 ta tranzaksiyani** yuklaydi.

---

## Asosiy funksional imkoniyatlar

- **Boshqaruv paneli (Dashboard):** Real vaqtdagi 4 ta KPI ko‘rsatkich (jami ombor qiymati UZSda, SKU soni, kritik zaxiralar, oylik aylanma), ABC-tahlil taqsimoti diagrammasi, oxirgi 10 kunlik kirim-chiqim dinamikasi grafigi hamda kritik zaxiralar tezkor ro‘yxati.
- **Ombor va Zaxiralar:**
  - **Barcha materiallar:** SKU, toifa, ABC-XYZ tasnifi va zaxira holati bo‘yicha filtrlash, tezkor `+ Kirim` / `- Chiqim` amallari hamda o‘ng tomondan chiqadigan zamonaviy **Slide-over Drawer** oynalari.
  - **Ombor zonalari:** `A-01 (Xomashyo)`, `B-02 (Furnitura)`, `C-01 (Qadoqlash)`, `D-01 (Tayyor mahsulot)` zonalari kesimida sig‘im bandligi progress-bari va saqlash yacheykalari (`bin_location`) jadvali.
  - **Inventarizatsiya:** Har bir material uchun *“Faktik sanoq”* kiritish, `+`/`-` farq va farq summasini avtomatik hisoblash hamda bir tugma bilan bazaga `ADJUST` tranzaksiyasini yozish.
- **Harakatlar va Ta’minot:**
  - **Kirim-Chiqim jurnali:** FIFO partiya kodlari (`batch_code`), hujjat raqamlari (`KIR-...`, `CHQ-...`, `INV-...`) va chiqim vaqtida omborda qoldiq yetarliligini qat’iy tekshirish.
  - **Xarid rejasi (MRP):** `current_stock <= min_stock * 1.25` shartiga tushgan materiallar uchun tavsiya etilgan buyurtma miqdorini (`max((min_stock * 2) - current_stock, safety_stock)`) hisoblash, umumiy byudjet va bir klikda kirim qabul qilish.
  - **Yetkazib beruvchilar:** Ta’minotchi korxonalar kesimida SKU soni, o‘rtacha yetkazib berish muddati (`lead_time_days`), kritik pozitsiyalar va ombor qiymati.
- **Tahlil va Hisobotlar:**
  - **ABC-XYZ va ROP Kalkulyator:** 9 katakli (`AX`–`CZ`) strategik matritsa hamda kunlik sarf ($D$), yetkazib berish muddati ($L$) va xavfsizlik zaxirasi ($SS$) bo‘yicha jonli $\text{ROP} = (D \times L) + SS$ simulyatori.
  - **Zaxira aylanishi KPI:** Zaxira aylanish koeffitsienti (`Inventory Turnover`), o‘rtacha saqlanish kunlari, sekin aylanuvchi materiallar tahlili va hisobotni `.csv` formatida eksport qilish.
- **Tezkor SaaS UX:** Istalgan sahifadan **`Ctrl + K`** orqali ochiladigan **Command Palette** tezkor qidiruvi, `sonner` bildirishnomalari, Skeleton loader’lar va bir klikda **"Demo holatga qaytarish"** (`/api/demo/reset`) tugmasi.

---

## Interfeys ko‘rinishlari

### Boshqaruv paneli va KPI tahlili
![Boshqaruv paneli](docs/screenshots/01_dashboard.png)

### Ombor zaxiralari va Slide-over Drawer
![Ombor zaxiralari va Slide-over Drawer](docs/screenshots/02_inventory_drawer.png)

### Ombor zonalari va saqlash yacheykalari
![Ombor zonalari](docs/screenshots/03_zones.png)

### Inventarizatsiya (Faktik sanoq va solishtirish)
![Inventarizatsiya](docs/screenshots/04_stocktake.png)

### Avtomatik xarid rejasi (MRP / Procurement)
![Avtomatik xarid rejasi](docs/screenshots/05_procurement.png)

### ABC-XYZ matritsa va jonli ROP kalkulyatori
![ABC-XYZ va ROP Kalkulyator](docs/screenshots/06_abc_xyz_rop.png)

### Tezkor qidiruv (`Ctrl + K` Command Palette)
![Command Palette tezkor qidiruv](docs/screenshots/07_command_palette.png)

---

## Texnologik stek va Loyiha strukturasi

- **Backend:** Python 3.11+, FastAPI, SQLModel (SQLAlchemy), Pydantic v2, Uvicorn
- **Ma’lumotlar bazasi:** SQLite (`backend/wms.db`) — ilova ishga tushganda avtomatik yaratiladi va demo ma’lumotlar bilan to‘ldiriladi
- **Frontend:** React 18+, Vite, TypeScript, Tailwind CSS, `lucide-react`, `recharts`, `framer-motion`, `sonner`
- **Arxitektura:** `frontend/dist` build natijasi to‘g‘ridan-to‘g‘ri FastAPI `StaticFiles` va SPA fallback orqali uzatiladi (CORS muammosiz yagona servis)

```text
OmborERP/
├── docs/
│   ├── SPECIFICATION.md          # Platformaning to‘liq texnik spetsifikatsiyasi
│   ├── logo.svg                  # Vektor logotip (SVG)
│   ├── logo.png                  # Taqdimot uchun shaffof fonli logotip (512×512 PNG)
│   └── screenshots/              # Interfeys skrinshotlari (01..07)
├── backend/
│   ├── main.py                   # FastAPI ilovasi, API endpointlar va SPA StaticFiles
│   ├── database.py               # SQLite ulanishi va sessiya boshqaruvi
│   ├── models.py                 # SQLModel jadvallari va Pydantic sxemalar
│   ├── services.py               # ABC-XYZ, Reorder Point, Xarid rejasi va Audit algoritmlari
│   └── seed_data.py              # 15 ta o‘zbekcha material va 25 ta tranzaksiya
├── frontend/
│   ├── public/favicon.svg        # Brauzer ikonkasi
│   ├── package.json
│   ├── vite.config.ts
│   └── src/
│       ├── App.tsx
│       ├── api/client.ts
│       ├── components/           # Sidebar, TopHeader, BrandLogo, CommandPalette, Drawerlar, Grafiklar
│       └── pages/                # 9 ta asosiy ERP sahifasi
├── requirements.txt
├── render.yaml
├── Dockerfile
├── .gitignore
└── README.md
```

---

## Lokal ishga tushirish qo‘llanmasi

### 1. Repozitoriyni klonlash
```bash
git clone https://github.com/yulchiyev-ziyodjon-2005/OmborERP.git
cd OmborERP
```

### 2. Python muhitini sozlash va paketlarni o‘rnatish

**Windows (PowerShell):**
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

**Linux / macOS:**
```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### 3. Frontendni yig‘ish (Build)
```bash
cd frontend
npm install
npm run build
cd ..
```

### 4. Serverni ishga tushirish
```bash
uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

Ilova ishga tushgandan so‘ng brauzerda quyidagi manzilni oching:
- **Veb-platforma:** `http://127.0.0.1:8000`
- **API hujjatlari (Swagger UI):** `http://127.0.0.1:8000/docs`

> Eslatma: Agar kompyuteringizda `8000`-port boshqa servis (masalan, Docker) tomonidan band qilingan bo‘lsa, `--port 8001` orqali ishga tushirishingiz mumkin.
