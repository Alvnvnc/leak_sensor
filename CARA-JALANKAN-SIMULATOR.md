# 🚀 Cara Menjalankan Simulator Leak Sensor

## Metode 1: Upload ke ESP32 (Recommended)

Meskipun sensor belum ada, simulator tetap bisa jalan karena data di-generate secara sintetis.

### Langkah-langkah:

#### 1. Buka File Simulator
```bash
# Buka leakage-simulator.ino di Arduino IDE
```

#### 2. Install Board ESP32 (jika belum)
1. Buka **File → Preferences**
2. Di **Additional Board Manager URLs**, tambahkan:
   ```
   https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json
   ```
3. Buka **Tools → Board → Boards Manager**
4. Cari **ESP32** dan klik **Install**

#### 3. Pilih Board
- **Tools → Board → ESP32 Arduino → ESP32 Dev Module**

#### 4. Install Library (jika diperlukan)
Jika ada error library tidak ditemukan, install via **Tools → Manage Libraries**:
- `Blynk` (oleh Volodymyr Shymanskyy)
- `Universal Telegram Bot` (jika ingin test Telegram)

**Catatan:** Di simulator mode, library WiFi/Blynk/Telegram tidak wajib (hanya digunakan jika `SIMULATE_WIFI = true`).

#### 5. Upload Program
- Klik tombol **Upload** (→) di Arduino IDE
- Tunggu sampai selesai compile dan upload
- Pastikan ESP32 terhubung via USB

#### 6. Buka Serial Monitor
- Klik ikon **Serial Monitor** (kanan atas) atau **Tools → Serial Monitor**
- Set **Baud Rate: 115200**
- Set **Line ending: Both NL & CR** atau **Newline**

#### 7. Lihat Output
Anda akan melihat output seperti ini:
```
╔════════════════════════════════════════╗
║  LEAK SENSOR - SIMULATOR MODE          ║
╚════════════════════════════════════════╝

[SIM] Running in SIMULATION MODE
[SIM] Hardware: MOCKED
[SIM] WiFi: DISABLED
[SIM] Blynk: DISABLED
[SIM] Telegram: DISABLED

[SIM] Calculating ADC offset...
[SIM] ADC offset: 2047.500
[SIM] Calibration loaded: 0.992000
[SIM] System ready!

=== Sensor Current Monitor (SCT-013-000) ===
Loaded CAL: 0.992000
ADC offset: 2047.500

=== Monitoring Started ===

Irms raw: 0.0080 A, EMA: 0.0080 A, CAL: 0.992000
╔════════════════════╗
║ Arus    NORMAL     ║
║ 0.0080 A           ║
╚════════════════════╝
```

---

## Metode 2: Wokwi Online Simulator (Tanpa Hardware)

Jika Anda tidak punya ESP32 atau ingin test lebih cepat tanpa upload.

### Langkah-langkah:

#### 1. Buat Project Baru
1. Buka https://wokwi.com
2. Klik **+ New Project**
3. Pilih **ESP32**

#### 2. Copy Kode
1. Buka file `leakage-simulator.ino`
2. Copy semua isinya
3. Paste ke editor Wokwi (ganti kode default)

#### 3. Setup Libraries
Di Wokwi, edit `diagram.json` atau gunakan Libraries tab untuk install:
- Blynk (optional)
- UniversalTelegramBot (optional)

**Catatan:** Untuk testing cepat, biarkan `SIMULATE_WIFI = false` agar tidak perlu setup WiFi di Wokwi.

#### 4. Run Simulation
- Klik tombol **▶️ Start Simulation**
- Buka tab **Serial Monitor** (bawah)
- Lihat output simulasi

---

## Metode 3: PlatformIO (Advanced)

Jika Anda menggunakan PlatformIO sebagai IDE.

### Langkah-langkah:

#### 1. Buat Project
```bash
cd /home/alvn/Documents/playground/leak_sensor
mkdir leakage-simulator-platformio
cd leakage-simulator-platformio
pio project init --board esp32dev
```

#### 2. Copy File
```bash
cp ../leakage-simulator.ino src/main.cpp
```

#### 3. Edit platformio.ini
Tambahkan libraries yang diperlukan:
```ini
[env:esp32dev]
platform = espressif32
board = esp32dev
framework = arduino
lib_deps = 
    blynk/Blynk@^1.2.0
    werno/UniversalTelegramBot@^0.4.2
```

#### 4. Build & Upload
```bash
pio run -t upload
pio device monitor
```

---

## 🎮 Test Fitur Simulator

### 1. Test Auto Scenario
Simulator akan otomatis berganti setiap 30 detik:
- **0-30s**: NORMAL (< 10mA)
- **30-60s**: WARNING (10-30mA)  
- **60-90s**: DANGER (> 30mA)

Tunggu dan lihat status berubah otomatis!

### 2. Test Manual Control
Di Serial Monitor, ketik perintah:
```
SCENARIO 0    → Set ke NORMAL
SCENARIO 1    → Set ke WARNING
SCENARIO 2    → Set ke DANGER
CAL 0.22      → Kalibrasi dengan nilai 0.22 A
ZERO          → Reset offset
SHOW          → Tampilkan kalibrasi
HELP          → Tampilkan semua perintah
```

### 3. Test dengan API (Optional)
Jika ingin test pengiriman data ke API:

#### A. Setup API Lokal
```bash
cd website
npm install
npm run dev
```

#### B. Cek IP Komputer
```bash
# Linux/Mac
ip addr show | grep inet
# atau
ifconfig

# Windows
ipconfig
```

Cari IP seperti `192.168.1.100` atau `192.168.0.100`

#### C. Edit Simulator
Buka `leakage-simulator.ino` dan edit:
```cpp
#define SIMULATE_WIFI true
const char* WIFI_SSID = "YourWiFiName";
const char* WIFI_PASS = "YourWiFiPassword";
const char* API_ENDPOINT = "http://192.168.1.100:3000/api/sensor-data";
```
(Ganti IP dengan IP komputer Anda)

#### D. Upload Ulang
Upload lagi dan lihat di Serial Monitor:
```
[SIM-API] Real POST: {"current":0.0080,"status":"NORMAL","timestamp":12345}
[SIM-API] Response: 200
```

---

## 🔧 Troubleshooting

### Error: "Board not found"
- Install ESP32 board support (lihat Metode 1, langkah 2)
- Restart Arduino IDE

### Error: "Library not found"
- Install library via Library Manager
- Atau disable WiFi/Blynk/Telegram (set ke `false`)

### Serial Monitor kosong
- Cek baud rate: harus **115200**
- Cek koneksi USB ke ESP32
- Coba unplug dan plug lagi USB
- Restart Serial Monitor

### Program tidak jalan
- Pastikan `SIMULATION_MODE = true`
- Cek apakah ESP32 terdeteksi di **Tools → Port**
- Coba upload lagi

### WiFi tidak connect
- Normal jika `SIMULATE_WIFI = false`
- Jika `true`, pastikan:
  - ESP32 dalam jangkauan WiFi
  - SSID dan password benar
  - WiFi menggunakan 2.4GHz (ESP32 tidak support 5GHz)

---

## ✅ Checklist

Sebelum mulai:
- [ ] Arduino IDE terinstall
- [ ] ESP32 board support terinstall
- [ ] ESP32 terhubung via USB
- [ ] Port COM terdeteksi di Arduino IDE
- [ ] File `leakage-simulator.ino` sudah dibuka

Setelah upload:
- [ ] Serial Monitor terbuka (115200 baud)
- [ ] Output simulator muncul
- [ ] Status berubah otomatis (NORMAL → WARNING → DANGER)
- [ ] Perintah Serial bisa digunakan (CAL, ZERO, SHOW, dll)

---

## 📊 Contoh Output yang Benar

Jika simulator jalan dengan benar, Anda akan melihat:

```
╔════════════════════════════════════════╗
║  LEAK SENSOR - SIMULATOR MODE          ║
╚════════════════════════════════════════╝

[SIM] Running in SIMULATION MODE
...
=== Monitoring Started ===

Irms raw: 0.0080 A, EMA: 0.0080 A, CAL: 0.992000
╔════════════════════╗
║ Arus    NORMAL     ║
║ 0.0080 A           ║
╚════════════════════╝

Irms raw: 0.0200 A, EMA: 0.0185 A, CAL: 0.992000
╔════════════════════╗
║ Arus    WARNING    ║
║ 0.0185 A           ║
╚════════════════════╝

Irms raw: 0.0400 A, EMA: 0.0380 A, CAL: 0.992000
╔════════════════════╗
║ Arus    DANGER     ║
║ 0.0380 A           ║
╚════════════════════╝
```

---

## 🎯 Next Steps

Setelah simulator berhasil jalan:
1. Test semua perintah Serial (CAL, ZERO, SHOW, SCENARIO)
2. Monitor perubahan status otomatis
3. Test API integration (jika mau)
4. Ketika hardware ready, gunakan `leakage.ino` (bukan simulator)

---

**Selamat testing!** 🎉

Jika ada masalah, cek bagian Troubleshooting atau tanya lagi!
