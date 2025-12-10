# 🔬 Panduan Testing Program Leak Sensor Tanpa Hardware

## Overview

File `leakage-simulator.ino` adalah versi simulator dari program asli yang memungkinkan Anda test program tanpa hardware. Simulator ini akan:

- ✅ Generate data sensor sintetis (sine wave AC 50Hz)
- ✅ Simulasi LCD display via Serial Monitor
- ✅ Test semua logika program (status, kalibrasi, dll)
- ✅ Optional: Test WiFi/Blynk/Telegram jika tersedia

## Cara Menggunakan

### 1. Setup Arduino IDE

Pastikan Anda sudah install:
- Arduino IDE atau PlatformIO
- ESP32 Board Support (untuk ESP32)
- Library yang diperlukan (akan otomatis di-include)

### 2. Konfigurasi Simulator

Buka `leakage-simulator.ino` dan edit bagian ini di awal file:

```cpp
#define SIMULATION_MODE true    // Pastikan true untuk simulasi
#define SIMULATE_WIFI false     // Set true jika mau test WiFi
#define SIMULATE_BLYNK false    // Set true jika mau test Blynk (butuh WiFi)
#define SIMULATE_TELEGRAM false // Set true jika mau test Telegram (butuh WiFi)
```

### 3. Upload ke ESP32 (atau Run di Simulator)

**Opsi A: Upload ke ESP32 (Recommended)**
- Buka file di Arduino IDE
- Pilih board: ESP32 Dev Module
- Upload seperti biasa
- Buka Serial Monitor (115200 baud)

**Opsi B: Simulator Online**
- Gunakan Wokwi (https://wokwi.com) - simulator ESP32 online
- Copy paste kode ke Wokwi
- Run simulation

### 4. Test Program

Setelah upload, Serial Monitor akan menampilkan:

```
╔════════════════════════════════════════╗
║  LEAK SENSOR - SIMULATOR MODE          ║
╚════════════════════════════════════════╝

[SIM] Running in SIMULATION MODE
[SIM] Hardware: MOCKED
...

=== Monitoring Started ===

Irms raw: 0.0080 A, EMA: 0.0080 A, CAL: 0.992000
╔════════════════════╗
║ Arus    NORMAL     ║
║ 0.0080 A           ║
╚════════════════════╝
```

## Fitur Simulator

### 1. Auto Scenario Testing

Simulator otomatis mengubah nilai arus setiap 30 detik:
- **0-30 detik**: NORMAL (< 10mA)
- **30-60 detik**: WARNING (10-30mA)
- **60-90 detik**: DANGER (> 30mA)
- **90+ detik**: Loop kembali ke NORMAL

Ini memungkinkan Anda test semua kondisi tanpa intervensi manual.

### 2. Manual Scenario Control

Anda bisa kontrol scenario manual via Serial Monitor:

```
SCENARIO 0  → Set ke NORMAL mode
SCENARIO 1  → Set ke WARNING mode
SCENARIO 2  → Set ke DANGER mode
```

### 3. Test Kalibrasi

Test fitur kalibrasi seperti di hardware asli:

```
CAL 0.22    → Kalibrasi dengan nilai 0.22 A
ZERO        → Reset offset ADC
SHOW        → Tampilkan nilai kalibrasi dan offset
HELP        → Tampilkan semua perintah
```

### 4. Mock LCD Display

LCD display di-simulasikan dengan ASCII art di Serial Monitor:
```
╔════════════════════╗
║ Arus    NORMAL     ║
║ 0.0080 A           ║
╚════════════════════╝
```

## Testing API Endpoint

Jika Anda ingin test pengiriman data ke API:

1. **Setup API lokal** (jika belum):
   ```bash
   cd website
   npm install
   npm run dev
   ```

2. **Enable WiFi di simulator**:
   ```cpp
   #define SIMULATE_WIFI true
   const char* API_ENDPOINT = "http://192.168.1.100:3000/api/sensor-data";
   ```
   (Ganti IP dengan IP komputer Anda)

3. **Update WiFi credentials** di kode:
   ```cpp
   const char* WIFI_SSID = "YourWiFi";
   const char* WIFI_PASS = "YourPassword";
   ```

4. Upload dan monitor Serial Monitor - akan muncul log:
   ```
   [SIM-API] Real POST: {"current":0.0080,"status":"NORMAL","timestamp":12345}
   [SIM-API] Response: 200
   ```

## Troubleshooting

### Serial Monitor tidak muncul output?
- Pastikan baud rate 115200
- Pastikan port COM benar
- Cek koneksi USB ke ESP32

### WiFi tidak connect di simulator?
- Normal jika `SIMULATE_WIFI = false`
- Jika `true`, pastikan credentials benar
- Pastikan ESP32 dalam jangkauan WiFi

### Data terlalu stabil/tidak realistis?
- Edit `SIM_NOISE_LEVEL` untuk tambah variasi
- Edit `SIM_CURRENT_AMPLITUDE` untuk ubah range arus

## Perbandingan dengan Hardware Asli

| Fitur | Hardware | Simulator |
|-------|----------|-----------|
| ADC Reading | Real sensor | Sine wave sintetis |
| LCD Display | Real LCD | ASCII art di Serial |
| WiFi/Blynk | Real | Optional (butuh WiFi) |
| Logika Program | ✅ | ✅ |
| Kalibrasi | ✅ | ✅ |
| Status Detection | ✅ | ✅ |
| Telegram Notif | ✅ | Optional |

## Tips

1. **Test semua scenario** - Gunakan manual control untuk test edge cases
2. **Monitor Serial output** - Semua output ada di Serial Monitor
3. **Test API integration** - Enable WiFi dan test dengan API lokal
4. **Compare dengan code asli** - Pastikan logika sama dengan `leakage.ino`

## Next Steps

Setelah testing selesai dan hardware ready:
1. Copy semua perubahan dari simulator ke `leakage.ino`
2. Set `SIMULATION_MODE = false` (atau gunakan file asli)
3. Upload ke hardware real
4. Lakukan kalibrasi dengan hardware real

---

**Selamat Testing!** 🚀
