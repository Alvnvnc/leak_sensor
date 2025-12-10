# ⚡ Quick Start Guide

## Setup Cepat (5 Menit)

### 1. Install & Setup
```bash
cd website
npm install
cp .env.example .env
# Edit .env dengan kredensial database Anda
```

### 2. Setup Database
```bash
# Buat database di MySQL
mysql -u root -p
CREATE DATABASE leak_sensor_db;
EXIT;

# Generate Prisma & push schema
npm run db:generate
npm run db:push
```

### 3. Run Server
```bash
npm run dev
```

### 4. Test API
```bash
# Di terminal lain
./test-api.sh
```

### 5. Update ESP32
Edit `leakage.ino`:
```cpp
const char* API_ENDPOINT = "http://YOUR_IP:3000/api/sensor-data";
```

## 📁 Struktur Project

```
website/
├── app/
│   ├── api/
│   │   └── sensor-data/
│   │       └── route.ts      # API endpoint
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── lib/
│   └── prisma.ts             # Prisma client
├── prisma/
│   └── schema.prisma         # Database schema
├── database-setup.sql        # SQL manual (optional)
├── test-api.sh              # Test script
├── package.json
├── .env.example
└── README.md
```

## 🔗 Endpoint

**POST** `/api/sensor-data`

Request:
```json
{
  "current": 0.0123,
  "status": "NORMAL",
  "timestamp": 12345678
}
```

Response:
```json
{
  "success": true,
  "message": "Data saved successfully",
  "id": 1
}
```

## 📊 Lihat Data

```bash
npm run db:studio
```

Buka browser di `http://localhost:5555`

