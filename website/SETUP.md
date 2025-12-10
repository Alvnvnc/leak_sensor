# 🚀 Setup Guide - Leak Sensor Next.js API

## Langkah-langkah Setup Lengkap

### 1. Install Node.js & npm
Pastikan sudah install Node.js versi 18 atau lebih baru:
```bash
node --version  # harus >= 18
npm --version
```

### 2. Install Dependencies
```bash
cd website
npm install
```

### 3. Setup Database

#### A. Buat Database MySQL
```bash
# Login ke MySQL
mysql -u root -p

# Buat database
CREATE DATABASE leak_sensor_db;
EXIT;
```

#### B. Konfigurasi Environment Variables
```bash
# Copy file contoh
cp .env.example .env

# Edit .env dengan editor favorit Anda
nano .env
# atau
code .env
```

Edit isi `.env`:
```env
DATABASE_URL="mysql://root:password@localhost:3306/leak_sensor_db"
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**Ganti:**
- `root` → username MySQL Anda
- `password` → password MySQL Anda
- `localhost:3306` → host dan port MySQL Anda

#### C. Setup Schema Database

**Option 1: Menggunakan Prisma (Recommended)**
```bash
# Generate Prisma Client
npm run db:generate

# Push schema ke database (membuat tabel otomatis)
npm run db:push
```

**Option 2: Manual SQL**
```bash
# Jalankan script SQL
mysql -u root -p leak_sensor_db < database-setup.sql
```

Kemudian generate Prisma Client:
```bash
npm run db:generate
```

### 4. Test Database Connection
```bash
# Buka Prisma Studio untuk melihat data
npm run db:studio
```

Browser akan terbuka di `http://localhost:5555`

### 5. Run Development Server
```bash
npm run dev
```

Server akan berjalan di `http://localhost:3000`

### 6. Test API Endpoint

#### Menggunakan curl:
```bash
curl -X POST http://localhost:3000/api/sensor-data \
  -H "Content-Type: application/json" \
  -d '{
    "current": 0.0123,
    "status": "NORMAL",
    "timestamp": 12345678
  }'
```

#### Menggunakan Postman:
- Method: POST
- URL: `http://localhost:3000/api/sensor-data`
- Headers: `Content-Type: application/json`
- Body (raw JSON):
```json
{
  "current": 0.0123,
  "status": "NORMAL",
  "timestamp": 12345678
}
```

### 7. Update ESP32 Code

Edit file `leakage.ino`:

```cpp
// Untuk development lokal (ganti IP dengan IP komputer Anda):
const char* API_ENDPOINT = "http://192.168.1.100:3000/api/sensor-data";

// Untuk production:
// const char* API_ENDPOINT = "https://yourdomain.com/api/sensor-data";
```

**Cara cari IP komputer:**
- Linux/Mac: `ifconfig` atau `ip addr`
- Windows: `ipconfig`
- Cari IP di network yang sama dengan ESP32 (biasanya 192.168.x.x)

### 8. Deploy ke Production

#### Option A: Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables di Vercel dashboard
# DATABASE_URL=mysql://...
```

#### Option B: Self-hosted
```bash
# Build
npm run build

# Run production
npm run start
```

## 🔧 Troubleshooting

### Error: "Can't reach database server"
- Pastikan MySQL/MariaDB sudah running
- Cek username/password di `.env`
- Cek host dan port di DATABASE_URL

### Error: "Table doesn't exist"
- Jalankan `npm run db:push` atau `database-setup.sql`

### ESP32 tidak bisa connect ke API
- Pastikan ESP32 dan komputer di network yang sama
- Cek firewall di komputer (buka port 3000)
- Pastikan URL di ESP32 benar (tanpa `.php` di akhir)

### Error: "Prisma Client not generated"
```bash
npm run db:generate
```

## 📊 Verifikasi Data Masuk

```bash
# Buka Prisma Studio
npm run db:studio

# Atau query langsung ke MySQL
mysql -u root -p leak_sensor_db
SELECT * FROM sensor_data ORDER BY created_at DESC LIMIT 10;
```

## ✅ Checklist Setup

- [ ] Node.js terinstall (>= 18)
- [ ] Dependencies terinstall (`npm install`)
- [ ] Database dibuat (`leak_sensor_db`)
- [ ] File `.env` dibuat dan dikonfigurasi
- [ ] Schema database dibuat (`npm run db:push`)
- [ ] Prisma Client generated (`npm run db:generate`)
- [ ] Development server running (`npm run dev`)
- [ ] API endpoint bisa diakses (`/api/sensor-data`)
- [ ] ESP32 code diupdate dengan URL yang benar
- [ ] Test POST request berhasil

