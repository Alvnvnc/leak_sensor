/******************
 Final code untuk SCT-013-000 (CT)
 - CALIBRATION disesuaikan = 0.992 (hasil kalibrasi dari data)
 - Perhitungan RMS diperbaiki: ADC_counts -> Vrms -> Irms
 - Stabilitas diperbaiki: sampling lebih lama + EMA lebih halus
 - Fitur: LCD, Blynk (V0,V1,V2,V3), Telegram, Serial CAL/ZERO/SHOW
******************/

#define BLYNK_TEMPLATE_ID   "TMPL60T9ihN0p"
#define BLYNK_TEMPLATE_NAME "Monitoring Arus Bocor"
#define BLYNK_AUTH_TOKEN    "_Rvrr7-DMWpOTHr3p0ol3-8RGtlxRNZ8"

const char* WIFI_SSID = "Starlink GGCP";
const char* WIFI_PASS = "GGCPPIUTILITAS";

const char* TELEGRAM_BOT_TOKEN = "8233418658:AAGb2mBuQc8IDLC7SLwu16v0WdcpS_mJ7n0";
const char* TELEGRAM_CHAT_ID  = "766856145";

// Website API endpoint (Next.js)
// Untuk production: ganti dengan URL website Anda
// const char* API_ENDPOINT = "https://yourwebsite.com/api/sensor-data";
// Untuk development lokal (ganti IP dengan IP komputer Anda):
// const char* API_ENDPOINT = "http://192.168.1.100:3000/api/sensor-data";
// Contoh dengan domain:
const char* API_ENDPOINT = "http://yourwebsite.com/api/sensor-data";

#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <HTTPClient.h>
#include <UniversalTelegramBot.h>
#include <BlynkSimpleEsp32.h>

WiFiClientSecure secured_client;
UniversalTelegramBot bot(TELEGRAM_BOT_TOKEN, secured_client);
BlynkTimer timer;

#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <math.h>
#include <Preferences.h>

const int SENSOR_PIN = 34;
const int LCD_SDA_PIN = 21;
const int LCD_SCL_PIN = 22;

/* === CALIBRATION: hanya ini yang diubah untuk menyesuaikan sensor dengan panel/clamp === */
float CALIBRATION = 0.992;   // hasil kalibrasi berdasarkan data (sesuaikan lagi via "CAL <A>" jika perlu)

/* threshold & timing */
const float NOISE_THRESHOLD = 0.005; // ignore noise < 5 mA
const unsigned long UPDATE_INTERVAL = 100; // update display setiap 100 ms
const unsigned long SAMPLES_TIME = 200;    // sampling RMS selama 200 ms untuk stabilitas

LiquidCrystal_I2C lcd(0x27, 16, 2);
Preferences prefs;

const float V_REF = 3.3;
const float ADC_RES = 4095.0; // 12-bit

float adc_offset = 0.0;
unsigned long lastUpdate = 0;

float emaIrms = 0.0;
const float EMA_ALPHA = 0.30; // lebih stabil daripada 0.5

// ranges (sesuai standar)
const float RANGE_NORMAL_MAX  = 0.010; // 10 mA
const float RANGE_WARNING_MAX = 0.030; // 30 mA

static unsigned long lastNormalNotify = 0UL;
const unsigned long NORMAL_NOTIFY_INTERVAL = 15UL * 60UL * 1000UL; // 15 menit

/* helper median */
float median3(float a, float b, float c) {
  if ((a <= b && b <= c) || (c <= b && b <= a)) return b;
  else if ((b <= a && a <= c) || (c <= a && a <= b)) return a;
  else return c;
}

/* baca RMS dengan sampling waktu ms_time
   cara:
   - ambil sampel ADC, kurangi offset
   - jumlahkan kuadrat
   - mean, sqrt -> RMS (dalam satuan ADC counts)
   - konversi ke Vrms lalu ke Irms via CALIBRATION
*/
float readCurrentRMS_samplesTime(unsigned long ms_time) {
  unsigned long start = millis();
  unsigned long n = 0;
  double sumSq = 0.0;

  while (millis() - start < ms_time) {
    int adc_raw = analogRead(SENSOR_PIN);
    double signal = (double)adc_raw - (double)adc_offset;
    sumSq += signal * signal;
    n++;
  }

  if (n == 0) return 0.0f;

  double meanSq = sumSq / (double)n;
  double rms_counts = sqrt(meanSq); // RMS dalam satuan ADC counts

  // konversi counts -> Volt RMS
  double V_rms = (rms_counts / ADC_RES) * V_REF;

  // untuk CT: Irms = V_rms * CALIBRATION (CAL mengandung faktor burden & pembagi)
  double Irms = V_rms * (double)CALIBRATION;

  return (float)Irms;
}

/* Preferences (simpan CAL) */
void saveCalibration(float c) { prefs.putFloat("cal", c); }
float loadCalibration(float defaultVal) { return prefs.getFloat("cal", defaultVal); }

/* Telegram helper */
void sendTelegramMessage(const String &text) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("TG: WiFi not connected");
    return;
  }
  Serial.print("TG -> "); Serial.println(text);
  bot.sendMessage(TELEGRAM_CHAT_ID, text, "");
}

/* HTTP POST ke Website API */
void sendToWebsite(float current, String status) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("API: WiFi not connected");
    return;
  }

  HTTPClient http;
  
  // Jika menggunakan HTTPS, uncomment baris ini:
  // http.begin(API_ENDPOINT);
  // http.setInsecure(); // untuk self-signed certificate
  
  // Jika menggunakan HTTP biasa:
  http.begin(API_ENDPOINT);
  
  http.addHeader("Content-Type", "application/json");
  
  // Format JSON: {"current":0.0123,"status":"NORMAL","timestamp":12345678}
  String jsonData = "{";
  jsonData += "\"current\":" + String(current, 4);
  jsonData += ",\"status\":\"" + status + "\"";
  jsonData += ",\"timestamp\":" + String(millis());
  jsonData += "}";
  
  Serial.print("API -> POST: "); Serial.println(jsonData);
  
  int httpCode = http.POST(jsonData);
  
  if (httpCode > 0) {
    Serial.print("API Response Code: "); Serial.println(httpCode);
    if (httpCode == HTTP_CODE_OK) {
      String response = http.getString();
      Serial.print("API Response: "); Serial.println(response);
    }
  } else {
    Serial.print("API Error: "); Serial.println(http.errorToString(httpCode));
  }
  
  http.end();
}

/* Serial helper help */
void printHelp() {
  Serial.println();
  Serial.println("Perintah Serial:");
  Serial.println("  CAL <arus_A>   -> kalibrasi; contoh: CAL 0.22");
  Serial.println("  ZERO           -> atur ulang offset ADC");
  Serial.println("  SHOW           -> tampilkan nilai kalibrasi");
  Serial.println();
}

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);

  Wire.begin(LCD_SDA_PIN, LCD_SCL_PIN);
  lcd.init();
  lcd.backlight();

  prefs.begin("ct_cal", false);
  CALIBRATION = loadCalibration(CALIBRATION);

  // hitung adc_offset (ZERO) pada awal
  long sum = 0;
  const int N = 3000;
  for (int i = 0; i < N; i++) {
    sum += analogRead(SENSOR_PIN);
    delayMicroseconds(150);
  }
  adc_offset = (float)sum / (float)N;

  // inisialisasi ema dengan pembacaan awal singkat
  emaIrms = readCurrentRMS_samplesTime(50);

  lcd.clear();
  lcd.setCursor(0,0); lcd.print("Ready");
  lcd.setCursor(0,1); lcd.print("CAL:"); lcd.print(CALIBRATION, 4);

  Serial.println("=== Sensor Current Monitor (SCT-013-000) ===");
  Serial.print("Loaded CAL: "); Serial.println(CALIBRATION, 6);
  Serial.print("ADC offset: "); Serial.println(adc_offset, 3);
  printHelp();

  // WiFi, Blynk, Telegram init
  secured_client.setInsecure();
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  Serial.print("Connecting WiFi");
  unsigned long startWi = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - startWi < 20000) {
    delay(200); Serial.print(".");
  }
  Serial.println();
  if (WiFi.status() == WL_CONNECTED) {
    Serial.print("WiFi OK, IP: "); Serial.println(WiFi.localIP());
  } else {
    Serial.println("WiFi not connected (will still attempt Blynk).");
  }

  Blynk.begin(BLYNK_AUTH_TOKEN, WIFI_SSID, WIFI_PASS);
  timer.setInterval(1000L, [](){ Blynk.run(); }); // keep Blynk alive
}

/* Serial commands (CAL/ZERO/SHOW/HELP) */
void handleSerialCommands() {
  if (!Serial.available()) return;
  String line = Serial.readStringUntil('\n');
  line.trim();
  if (line.length() == 0) return;
  line.toUpperCase();

  if (line.startsWith("CAL")) {
    float realVal = 0.0;
    int i = line.indexOf(' ');
    if (i > 0) {
      String num = line.substring(i + 1);
      num.trim();
      realVal = num.toFloat();
    }
    if (realVal > 0.0001) {
      // ambil beberapa pembacaan dan rata-rata untuk kalibrasi lebih baik
      float m1 = readCurrentRMS_samplesTime(SAMPLES_TIME);
      delay(50);
      float m2 = readCurrentRMS_samplesTime(SAMPLES_TIME);
      delay(50);
      float m3 = readCurrentRMS_samplesTime(SAMPLES_TIME);
      float imeas = (m1 + m2 + m3) / 3.0f;
      if (imeas <= 0.0) imeas = 0.000001;
      float ratio = realVal / imeas;
      CALIBRATION *= ratio;
      saveCalibration(CALIBRATION);
      Serial.print("Kalibrasi disimpan. New CAL = ");
      Serial.println(CALIBRATION, 6);
    } else {
      Serial.println("Format salah. Contoh: CAL 0.22");
    }

  } else if (line == "ZERO") {
    long sum = 0;
    const int N = 3000;
    for (int i = 0; i < N; i++) {
      sum += analogRead(SENSOR_PIN);
      delayMicroseconds(150);
    }
    adc_offset = (float)sum / (float)N;
    Serial.print("ADC offset updated: ");
    Serial.println(adc_offset, 3);

  } else if (line == "SHOW") {
    Serial.print("CAL = ");
    Serial.println(CALIBRATION, 6);
    Serial.print("ADC offset = ");
    Serial.println(adc_offset, 3);

  } else if (line == "HELP") {
    printHelp();
  } else {
    Serial.println("Perintah tidak dikenali. Ketik HELP");
  }
}

/* Main loop */
void loop() {
  Blynk.run();
  timer.run();
  handleSerialCommands();

  if (millis() - lastUpdate >= UPDATE_INTERVAL) {
    lastUpdate = millis();

    // ambil 3 kali RMS (median + rata2 pendek untuk stabilitas)
    float r1 = readCurrentRMS_samplesTime(SAMPLES_TIME);
    float r2 = readCurrentRMS_samplesTime(SAMPLES_TIME);
    float r3 = readCurrentRMS_samplesTime(SAMPLES_TIME);
    float Irms_raw = median3(r1, r2, r3);

    // apply noise threshold (ignore very small values)
    if (Irms_raw < NOISE_THRESHOLD) Irms_raw = 0.0f;

    // EMA smoothing (untuk tampilan LCD dan Blynk)
    emaIrms = (EMA_ALPHA * Irms_raw) + ((1.0 - EMA_ALPHA) * emaIrms);

    // serial log
    Serial.print("Irms raw: ");
    Serial.print(Irms_raw, 4);
    Serial.print(" A, EMA: ");
    Serial.print(emaIrms, 4);
    Serial.print(" A, CAL: ");
    Serial.println(CALIBRATION, 6);

    // LCD tampil
    lcd.setCursor(0, 0);
    lcd.print("Arus            ");
    lcd.setCursor(0, 1);
    lcd.print(String(emaIrms, 3));
    lcd.print(" A     ");

    // tentukan status
    String status;
    if (emaIrms <= RANGE_NORMAL_MAX) status = "NORMAL";
    else if (emaIrms <= RANGE_WARNING_MAX) status = "WARNING";
    else status = "DANGER";

    lcd.setCursor(6, 0);
    lcd.print(status);
    lcd.print("   ");

    // Blynk update
    Blynk.virtualWrite(V0, String(emaIrms, 3));
    Blynk.virtualWrite(V1, status=="NORMAL"?255:0);
    Blynk.virtualWrite(V2, status=="WARNING"?255:0);
    Blynk.virtualWrite(V3, status=="DANGER"?255:0);

    // HTTP POST ke Website API
    sendToWebsite(emaIrms, status);

    // Telegram notifications:
    unsigned long now = millis();
    if (status == "WARNING" || status == "DANGER") {
      String msg = (status=="DANGER") ? "🚨 DANGER!\n" : "⚠️ WARNING!\n";
      msg += "Arus bocor: " + String(emaIrms, 3) + " A";
      sendTelegramMessage(msg);
    } else if (status == "NORMAL" && now - lastNormalNotify >= NORMAL_NOTIFY_INTERVAL) {
      String msg = "Status NORMAL\nArus bocor: " + String(emaIrms,3) + " A";
      sendTelegramMessage(msg);
      lastNormalNotify = now;
    }
  }
}
