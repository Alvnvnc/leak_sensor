# 🌐 Leak Sensor Website

Website dashboard untuk monitoring arus bocor menggunakan Next.js. Website ini menerima data dari ESP32 dan menampilkannya dalam bentuk visualisasi real-time.

> 📖 **Untuk dokumentasi lengkap proyek, lihat [README.md](../README.md) di root directory**

## 🚀 Setup

### 1. Install Dependencies

```bash
npm install
# atau
yarn install
# atau
pnpm install
```

### 2. Setup Database

#### Option A: MySQL/MariaDB (Recommended untuk production)

1. Buat database:
```sql
CREATE DATABASE leak_sensor_db;
```

2. Copy `.env.example` ke `.env`:
```bash
cp .env.example .env
```

3. Edit `.env` dan sesuaikan DATABASE_URL:
```
DATABASE_URL="mysql://username:password@localhost:3306/leak_sensor_db"
```

#### Option B: PostgreSQL

1. Buat database:
```sql
CREATE DATABASE leak_sensor_db;
```

2. Edit `.env`:
```
DATABASE_URL="postgresql://username:password@localhost:5432/leak_sensor_db"
```

3. Update `prisma/schema.prisma`:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

#### Option C: SQLite (untuk development/testing)

1. Edit `.env`:
```
DATABASE_URL="file:./dev.db"
```

2. Update `prisma/schema.prisma`:
```prisma
datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}
```

### 3. Generate Prisma Client & Push Schema

```bash
# Generate Prisma Client
npm run db:generate

# Push schema ke database (membuat tabel otomatis)
npm run db:push
```

Atau jika ingin menggunakan migration:
```bash
npm run db:migrate
```

### 4. Run Development Server

```bash
npm run dev
```

Website akan berjalan di `http://localhost:3000`

API endpoint: `http://localhost:3000/api/sensor-data`

## 📡 API Endpoint

### POST /api/sensor-data

Menerima data sensor dari ESP32.

**Request Body (JSON):**
```json
{
  "current": 0.0123,
  "status": "NORMAL",
  "timestamp": 12345678
}
```

**Response Success (200):**
```json
{
  "success": true,
  "message": "Data saved successfully",
  "id": 1
}
```

**Response Error (400/500):**
```json
{
  "success": false,
  "error": "Error message"
}
```

## 🔧 Update ESP32 Code

Update URL di `leakage.ino`:

```cpp
const char* API_ENDPOINT = "http://your-domain.com/api/sensor-data";
// atau untuk development lokal:
// const char* API_ENDPOINT = "http://192.168.1.100:3000/api/sensor-data";
```

## 📊 Database Schema

Tabel `sensor_data`:
- `id` (INT, AUTO_INCREMENT, PRIMARY KEY)
- `current` (DECIMAL(10, 6)) - Nilai arus dalam Ampere
- `status` (VARCHAR(20)) - NORMAL, WARNING, atau DANGER
- `timestamp` (BIGINT) - Timestamp dari ESP32 (millis)
- `created_at` (TIMESTAMP) - Waktu server saat data disimpan

## 🛠️ Useful Commands

```bash
# Development
npm run dev

# Build untuk production
npm run build

# Run production
npm run start

# Prisma Studio (GUI untuk melihat data)
npm run db:studio

# Generate Prisma Client
npm run db:generate

# Push schema ke database
npm run db:push
```

## 📝 Notes

- Pastikan database sudah dibuat sebelum menjalankan `db:push`
- Untuk production, gunakan environment variables yang aman
- Pastikan ESP32 dapat mengakses URL API (firewall, CORS, dll)

---

## 📚 Dokumentasi Lengkap

Untuk informasi lebih detail tentang:
- **ESP32 Setup**: Lihat [README utama - Setup ESP32](../README.md#-setup-esp32)
- **Komponen Hardware**: Lihat [README utama - Komponen](../README.md#-komponen-yang-digunakan)
- **Cara Kerja Sistem**: Lihat [README utama - Cara Kerja](../README.md#-cara-kerja-sistem)
- **Troubleshooting**: Lihat [README utama - Troubleshooting](../README.md#-troubleshooting)
- **Quick Start**: Lihat [QUICKSTART.md](QUICKSTART.md) untuk setup cepat

---

## 🔗 Link Terkait

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Recharts](https://recharts.org/)

---

**Selamat menggunakan!** 🚀

