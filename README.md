# 🔌 Leak Sensor Monitoring System

Sistem monitoring arus bocor menggunakan ESP32 untuk mendeteksi dan memantau arus bocor pada instalasi listrik. Data dari sensor dikirim ke website untuk visualisasi dan monitoring real-time.

## 📋 Daftar Isi

- [Tentang Proyek](#tentang-proyek)
- [Tentang ESP32](#tentang-esp32)
- [Komponen yang Digunakan](#komponen-yang-digunakan)
- [Bahasa Pemrograman](#bahasa-pemrograman)
- [Quick Start](#quick-start)
- [Dokumentasi Lengkap](#dokumentasi-lengkap)
- [Struktur Proyek](#struktur-proyek)

---

## 🎯 Tentang Proyek

Proyek ini adalah sistem monitoring arus bocor yang terdiri dari:

1. **ESP32 Firmware** (`leakage.ino`) - Program untuk membaca sensor arus bocor dan mengirim data ke website
2. **Website Dashboard** (`website/`) - Dashboard Next.js untuk visualisasi data real-time
3. **Simulator** (`leakage-simulator.ino`) - Versi simulator untuk testing tanpa hardware

### Fitur Utama

- ✅ Deteksi arus bocor dengan sensor SCT-013-000
- ✅ Status monitoring: NORMAL, WARNING, DANGER
- ✅ Display LCD I2C untuk monitoring lokal
- ✅ Dashboard web real-time dengan chart dan grafik
- ✅ Notifikasi Telegram (optional)
- ✅ Integrasi Blynk IoT (optional)
- ✅ API RESTful untuk integrasi eksternal

---

## 🎯 Tentang ESP32

**ESP32** adalah mikrokontroler yang dikembangkan oleh Espressif Systems dengan fitur:

- **WiFi & Bluetooth** built-in untuk konektivitas nirkabel
- **Dual-core processor** (240 MHz) untuk performa tinggi
- **ADC (Analog-to-Digital Converter)** 12-bit untuk membaca sensor analog
- **GPIO pins** yang banyak untuk menghubungkan berbagai komponen
- **Low power consumption** untuk aplikasi IoT
- **Arduino IDE compatible** untuk kemudahan pengembangan

Dalam proyek ini, ESP32 digunakan sebagai:
- **Data acquisition**: Membaca data dari sensor arus (SCT-013-000)
- **Data processing**: Menghitung RMS (Root Mean Square) arus bocor
- **Display controller**: Mengontrol LCD untuk menampilkan status
- **Communication hub**: Mengirim data ke website via WiFi, serta notifikasi via Telegram dan Blynk

---

## 🔧 Komponen yang Digunakan

### 1. **ESP32 Development Board**
   - Mikrokontroler utama dengan WiFi built-in
   - Pin GPIO untuk sensor dan LCD
   - USB untuk programming dan power supply

### 2. **SCT-013-000 Current Transformer (CT)**
   - Sensor arus non-invasive (clamp-on)
   - Range: 0-30A AC
   - Output: Voltage proportional dengan arus
   - Dihubungkan ke pin ADC ESP32 (GPIO 34)

### 3. **LCD I2C 16x2**
   - Display untuk menampilkan status dan nilai arus
   - Interface I2C untuk kemudahan koneksi
   - Address I2C: 0x27
   - Dihubungkan ke GPIO 21 (SDA) dan GPIO 22 (SCL)

### 4. **Burden Resistor**
   - Resistor untuk mengkonversi arus CT menjadi tegangan
   - Biasanya 33Ω atau 47Ω (tergantung spesifikasi CT)

### 5. **Komponen Pendukung**
   - Resistor pull-up untuk I2C (jika diperlukan)
   - Kabel jumper untuk koneksi
   - Power supply 5V untuk ESP32

---

## 💻 Bahasa Pemrograman

### **ESP32 (Firmware)**
- **Bahasa**: C++ (Arduino Framework)
- **IDE**: Arduino IDE atau PlatformIO
- **Libraries yang digunakan**:
  - `WiFi.h` - Koneksi WiFi
  - `HTTPClient.h` - HTTP requests ke API
  - `LiquidCrystal_I2C.h` - Kontrol LCD
  - `UniversalTelegramBot.h` - Notifikasi Telegram
  - `BlynkSimpleEsp32.h` - Integrasi Blynk IoT platform
  - `Preferences.h` - Penyimpanan data kalibrasi di EEPROM
  - `math.h` - Perhitungan matematika (RMS)

### **Website (Backend & Frontend)**
- **Bahasa**: TypeScript/JavaScript
- **Framework**: Next.js 15 (React Framework)
- **Styling**: Tailwind CSS
- **Database ORM**: Prisma
- **Database**: PostgreSQL (dapat diganti MySQL/SQLite)
- **Libraries utama**:
  - `next` - Framework web
  - `react` & `react-dom` - UI library
  - `@prisma/client` - Database client
  - `recharts` - Chart library untuk visualisasi data
  - `tailwindcss` - CSS framework

### **Database**
- **Bahasa**: SQL (via Prisma Schema)
- **Database**: PostgreSQL (production) / MySQL / SQLite (development)
- **ORM**: Prisma untuk type-safe database access

---

## 🚀 Quick Start

### Setup ESP32

1. **Install Arduino IDE** dan ESP32 board support
2. **Buka** `leakage.ino` di Arduino IDE
3. **Konfigurasi** WiFi credentials dan API endpoint
4. **Upload** ke ESP32
5. **Buka Serial Monitor** (115200 baud) untuk monitoring

📖 **Panduan lengkap**: Lihat bagian [Setup ESP32](#setup-esp32) di bawah

### Setup Website

1. **Install dependencies**:
   ```bash
   cd website
   npm install
   ```

2. **Setup database**:
   ```bash
   cp .env.example .env
   # Edit .env dengan kredensial database Anda
   npm run db:generate
   npm run db:push
   ```

3. **Run development server**:
   ```bash
   npm run dev
   ```

📖 **Panduan lengkap**: Lihat [website/README.md](website/README.md) atau [website/QUICKSTART.md](website/QUICKSTART.md)

---

## 📚 Dokumentasi Lengkap

### 📖 Dokumentasi Website

- **[website/README.md](website/README.md)** - Dokumentasi lengkap setup website, API endpoints, dan konfigurasi
- **[website/QUICKSTART.md](website/QUICKSTART.md)** - Quick start guide untuk setup cepat dalam 5 menit

### 🔌 Dokumentasi ESP32

- **`leakage.ino`** - Kode utama ESP32 dengan komentar lengkap
- **`leakage-simulator.ino`** - Versi simulator untuk testing tanpa hardware

### 📊 Cara Kerja Sistem

1. **Data Acquisition (ESP32)**
   - Sensor SCT-013-000 membaca arus bocor dari kabel listrik
   - ESP32 membaca output sensor melalui ADC (GPIO 34)
   - Sistem melakukan sampling selama 200ms untuk menghitung RMS
   - Nilai RMS dikonversi menjadi Ampere menggunakan faktor kalibrasi

2. **Data Processing (ESP32)**
   - Nilai arus di-smooth menggunakan EMA (Exponential Moving Average)
   - Sistem menentukan status berdasarkan threshold:
     - **NORMAL**: < 10mA
     - **WARNING**: 10-30mA
     - **DANGER**: > 30mA
   - Data ditampilkan di LCD I2C

3. **Data Transmission (ESP32 → Website)**
   - ESP32 mengirim data ke website via HTTP POST request
   - Format JSON: `{"current": 0.0123, "status": "NORMAL", "timestamp": 12345678}`
   - Data dikirim setiap 100ms (sesuai UPDATE_INTERVAL)

4. **Data Storage (Website)**
   - API endpoint (`/api/sensor-data`) menerima data dari ESP32
   - Data divalidasi dan disimpan ke database menggunakan Prisma
   - Database menyimpan: nilai arus, status, timestamp

5. **Data Visualization (Website)**
   - Dashboard menampilkan:
     - **Gauge Chart**: Nilai arus saat ini
     - **Line Chart**: Grafik historis arus bocor
     - **Status Indicator**: Visualisasi status (NORMAL/WARNING/DANGER)
     - **Data Table**: Tabel data sensor dengan filter dan pagination

---

## 🔌 Setup ESP32

### Prerequisites

- **Arduino IDE** (v1.8+ atau v2.0+) atau **PlatformIO**
- **ESP32 Board Support** untuk Arduino IDE
- **USB Cable** untuk menghubungkan ESP32 ke komputer

### Langkah-langkah Setup

#### 1. Install ESP32 Board Support di Arduino IDE

1. Buka **File → Preferences**
2. Di **Additional Board Manager URLs**, tambahkan:
   ```
   https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json
   ```
3. Buka **Tools → Board → Boards Manager**
4. Cari **ESP32** dan klik **Install**

#### 2. Install Libraries yang Diperlukan

Buka **Tools → Manage Libraries** dan install:

- **Blynk** (oleh Volodymyr Shymanskyy)
- **Universal Telegram Bot** (oleh Brian Lough)
- **LiquidCrystal_I2C** (oleh Frank de Brabander)

#### 3. Konfigurasi Kode ESP32

Buka file `leakage.ino` dan edit konfigurasi:

```cpp
// WiFi Credentials
const char* WIFI_SSID = "YourWiFiName";
const char* WIFI_PASS = "YourWiFiPassword";

// Telegram Bot (optional)
const char* TELEGRAM_BOT_TOKEN = "your_bot_token";
const char* TELEGRAM_CHAT_ID = "your_chat_id";

// Blynk (optional)
#define BLYNK_AUTH_TOKEN "your_blynk_token"

// Website API Endpoint
const char* API_ENDPOINT = "http://your-domain.com/api/sensor-data";
// Untuk development lokal:
// const char* API_ENDPOINT = "http://192.168.1.100:3000/api/sensor-data";
```

#### 4. Upload Kode ke ESP32

1. Pilih board: **Tools → Board → ESP32 Arduino → ESP32 Dev Module**
2. Pilih port: **Tools → Port → COMx** (atau `/dev/ttyUSB0` di Linux)
3. Klik **Upload** (→)
4. Tunggu sampai selesai compile dan upload

#### 5. Buka Serial Monitor

1. Klik ikon **Serial Monitor** (kanan atas)
2. Set **Baud Rate: 115200**
3. Lihat output untuk debugging

#### 6. Kalibrasi Sensor

Setelah upload, gunakan Serial Monitor untuk kalibrasi:

```
CAL 0.22    → Kalibrasi dengan nilai 0.22 A (sesuaikan dengan nilai sebenarnya)
ZERO        → Reset offset ADC
SHOW        → Tampilkan nilai kalibrasi dan offset
HELP        → Tampilkan semua perintah
```

### Wiring Diagram

```
ESP32          SCT-013-000
GPIO 34  ────── Output CT (via burden resistor)
GND      ────── GND CT

ESP32          LCD I2C
GPIO 21  ────── SDA
GPIO 22  ────── SCL
5V       ────── VCC
GND      ────── GND
```

---

## 📁 Struktur Proyek

```
leak_sensor/
├── leakage.ino                 # Kode utama ESP32 (firmware)
├── leakage-simulator.ino       # Versi simulator untuk testing
├── README.md                   # Dokumentasi utama (file ini)
│
└── website/                    # Website Next.js
    ├── app/
    │   ├── api/
    │   │   └── sensor-data/
    │   │       └── route.ts    # API endpoint untuk menerima data ESP32
    │   ├── components/
    │   │   ├── SensorDashboard.tsx  # Dashboard utama
    │   │   ├── MainChart.tsx        # Chart utama
    │   │   ├── DataTable.tsx        # Tabel data
    │   │   └── ...
    │   ├── layout.tsx          # Layout aplikasi
    │   └── page.tsx            # Halaman utama
    ├── prisma/
    │   └── schema.prisma       # Database schema
    ├── lib/
    │   └── prisma.ts           # Prisma client
    ├── package.json            # Dependencies
    ├── .env.example            # Template environment variables
    ├── README.md               # Dokumentasi website
    └── QUICKSTART.md           # Quick start guide
```

---

## 📡 API Endpoints

### POST `/api/sensor-data`

Menerima data sensor dari ESP32.

**Request Body:**
```json
{
  "current": 0.0123,
  "status": "NORMAL",
  "timestamp": 12345678
}
```

**Response:**
```json
{
  "success": true,
  "message": "Data saved successfully",
  "id": 1
}
```

📖 **Dokumentasi lengkap API**: Lihat [website/README.md](website/README.md#-api-endpoint)

---

## 🛠️ Troubleshooting

### ESP32 tidak terhubung ke WiFi
- Pastikan SSID dan password benar
- Pastikan ESP32 dalam jangkauan WiFi
- Pastikan WiFi menggunakan 2.4GHz (ESP32 tidak support 5GHz)

### Data tidak masuk ke database
- Cek koneksi database di `.env`
- Pastikan Prisma schema sudah di-push (`npm run db:push`)
- Cek log error di console website

### LCD tidak menampilkan data
- Cek koneksi I2C (SDA/SCL)
- Cek address I2C LCD (biasanya 0x27 atau 0x3F)
- Gunakan I2C scanner untuk mencari address yang benar

### Sensor tidak akurat
- Lakukan kalibrasi menggunakan perintah `CAL` di Serial Monitor
- Reset offset ADC menggunakan perintah `ZERO`
- Pastikan burden resistor sesuai dengan spesifikasi CT

---

## 📝 Perintah Serial ESP32

Setelah upload, gunakan Serial Monitor (115200 baud) untuk kontrol:

- `CAL <arus_A>` - Kalibrasi sensor dengan nilai arus sebenarnya
- `ZERO` - Reset offset ADC
- `SHOW` - Tampilkan nilai kalibrasi dan offset saat ini
- `HELP` - Tampilkan semua perintah yang tersedia

---

## 📚 Referensi

- [ESP32 Documentation](https://docs.espressif.com/projects/esp-idf/en/latest/esp32/)
- [Arduino ESP32](https://github.com/espressif/arduino-esp32)
- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [SCT-013-000 Datasheet](https://www.aliexpress.com/item/1005001621797973.html)

---

## 📄 License

Proyek ini bebas digunakan untuk keperluan pribadi maupun komersial.

---

## 👥 Kontribusi

Jika ingin berkontribusi, silakan buat pull request atau buka issue untuk diskusi.

---

**Selamat menggunakan Leak Sensor Monitoring System!** 🔌✨
