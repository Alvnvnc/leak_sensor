/******************
 SIMULATOR VERSION - untuk testing tanpa hardware
 - Simulasi pembacaan ADC dengan sine wave
 - Mock LCD display (output ke Serial)
 - WiFi/Telegram bisa nyala atau dimatikan (opsional)
 - Semua logika tetap sama seperti versi asli
******************/

// ===== SETUP SIMULASI =====
#define SIMULATION_MODE true   // Set true untuk mode simulasi
#define SIMULATE_WIFI false    // Set true jika ingin test WiFi (harus ada koneksi WiFi)
#define SIMULATE_TELEGRAM false // Set true jika ingin test Telegram (harus ada WiFi)

// Konfigurasi simulasi arus bocor
#define SIM_CURRENT_AMPLITUDE 0.015  // Amplitudo arus simulasi (15 mA)
#define SIM_CURRENT_FREQUENCY 50.0   // Frekuensi 50 Hz (standar PLN)
#define SIM_NOISE_LEVEL 0.002        // Level noise untuk realisme

// ===== KONFIGURASI =====
const char* WIFI_SSID = "Starlink GGCP";
const char* WIFI_PASS = "GGCPPIUTILITAS";

const char* TELEGRAM_BOT_TOKEN = "8233418658:AAGb2mBuQc8IDLC7SLwu16v0WdcpS_mJ7n0";
const char* TELEGRAM_CHAT_ID  = "766856145";

const char* API_ENDPOINT = "http://localhost:3000/api/sensor-data"; // Localhost untuk testing

#if SIMULATION_MODE && SIMULATE_WIFI
  #include <WiFi.h>
  #include <WiFiClientSecure.h>
  #include <HTTPClient.h>
  #include <UniversalTelegramBot.h>
  
  WiFiClientSecure secured_client;
  UniversalTelegramBot bot(TELEGRAM_BOT_TOKEN, secured_client);
#elif !SIMULATION_MODE
  #include <WiFi.h>
  #include <WiFiClientSecure.h>
  #include <HTTPClient.h>
  #include <UniversalTelegramBot.h>
  
  WiFiClientSecure secured_client;
  UniversalTelegramBot bot(TELEGRAM_BOT_TOKEN, secured_client);
#endif

#if !SIMULATION_MODE
  #include <Wire.h>
  #include <LiquidCrystal_I2C.h>
#endif

#include <math.h>
#if !SIMULATION_MODE
  #include <Preferences.h>
#endif

const int SENSOR_PIN = 34;
const int LCD_SDA_PIN = 21;
const int LCD_SCL_PIN = 22;

float CALIBRATION = 0.992;

const float NOISE_THRESHOLD = 0.005;
const unsigned long UPDATE_INTERVAL = 100;
const unsigned long SAMPLES_TIME = 200;

#if !SIMULATION_MODE
  LiquidCrystal_I2C lcd(0x27, 16, 2);
  Preferences prefs;
#endif

const float V_REF = 3.3;
const float ADC_RES = 4095.0;

float adc_offset = 2047.5; // Simulasi: offset di tengah (2047.5 dari 4095)
unsigned long lastUpdate = 0;

float emaIrms = 0.0;
const float EMA_ALPHA = 0.30;

const float RANGE_NORMAL_MAX  = 0.010;
const float RANGE_WARNING_MAX = 0.030;

static unsigned long lastNormalNotify = 0UL;
const unsigned long NORMAL_NOTIFY_INTERVAL = 15UL * 60UL * 1000UL;

// Variabel untuk simulasi
unsigned long sim_start_time = 0;
float sim_current_target = SIM_CURRENT_AMPLITUDE; // Target arus saat ini
unsigned long sim_scenario_start = 0;
int sim_scenario = 0; // 0=normal, 1=warning, 2=danger

/* ===== FUNGSI SIMULASI ===== */
float simulateADCReading() {
  if (!SIMULATION_MODE) {
    return (float)analogRead(SENSOR_PIN);
  }
  
  unsigned long now_ms = millis();
  float t = (now_ms - sim_start_time) / 1000.0; // waktu dalam detik
  
  // Generate sine wave untuk simulasi arus AC
  // Sinusoid: A * sin(2*PI*f*t)
  float base_signal = SIM_CURRENT_AMPLITUDE * sin(2.0 * PI * SIM_CURRENT_FREQUENCY * t);
  
  // Tambahkan noise random untuk realisme
  float noise = (random(-100, 100) / 100.0) * SIM_NOISE_LEVEL;
  
  // Simulasi scenario: ubah target arus berdasarkan waktu
  // 0-30s: NORMAL (<10mA)
  // 30-60s: WARNING (10-30mA)
  // 60-90s: DANGER (>30mA)
  // 90s+: kembali ke NORMAL (loop)
  unsigned long scenario_time = (now_ms - sim_scenario_start) / 1000;
  
  if (scenario_time < 30) {
    sim_current_target = 0.008; // NORMAL
    sim_scenario = 0;
  } else if (scenario_time < 60) {
    sim_current_target = 0.020; // WARNING
    sim_scenario = 1;
  } else if (scenario_time < 90) {
    sim_current_target = 0.040; // DANGER
    sim_scenario = 2;
  } else {
    sim_scenario_start = now_ms; // Reset scenario
    sim_current_target = 0.008;
    sim_scenario = 0;
  }
  
  // Interpolasi ke target (smooth transition)
  static float current_amplitude = SIM_CURRENT_AMPLITUDE;
  current_amplitude += (sim_current_target - current_amplitude) * 0.1;
  
  base_signal = current_amplitude * sin(2.0 * PI * SIM_CURRENT_FREQUENCY * t);
  
  // Konversi arus ke ADC counts (reverse dari perhitungan normal)
  // Irms -> Vrms -> ADC counts
  float V_rms = base_signal / CALIBRATION;
  float rms_counts = (V_rms / V_REF) * ADC_RES;
  
  // Tambahkan offset dan noise
  float adc_value = adc_offset + rms_counts * sqrt(2) + noise * 100;
  
  // Clamp ke range ADC (0-4095)
  if (adc_value < 0) adc_value = 0;
  if (adc_value > ADC_RES) adc_value = ADC_RES;
  
  return adc_value;
}

void mockLCDDisplay(float current, String status) {
  if (SIMULATION_MODE) {
    // Simulasi LCD display dengan ASCII art
    Serial.println("╔════════════════════╗");
    Serial.print("║ Arus    ");
    Serial.print(status);
    // Padding untuk align
    int pad = 16 - 9 - status.length();
    for (int i = 0; i < pad; i++) Serial.print(" ");
    Serial.println("║");
    Serial.print("║ ");
    Serial.print(current, 4);
    Serial.print(" A");
    pad = 18 - String(current, 4).length() - 3;
    for (int i = 0; i < pad; i++) Serial.print(" ");
    Serial.println("║");
    Serial.println("╚════════════════════╝");
  }
}

/* ===== FUNGSI ORIGINAL (dengan modifikasi untuk simulasi) ===== */
float median3(float a, float b, float c) {
  if ((a <= b && b <= c) || (c <= b && b <= a)) return b;
  else if ((b <= a && a <= c) || (c <= a && a <= b)) return a;
  else return c;
}

float readCurrentRMS_samplesTime(unsigned long ms_time) {
  unsigned long start = millis();
  unsigned long n = 0;
  double sumSq = 0.0;

  while (millis() - start < ms_time) {
    float adc_raw = simulateADCReading();
    double signal = (double)adc_raw - (double)adc_offset;
    sumSq += signal * signal;
    n++;
    delayMicroseconds(100); // Simulasi delay pembacaan
  }

  if (n == 0) return 0.0f;

  double meanSq = sumSq / (double)n;
  double rms_counts = sqrt(meanSq);

  double V_rms = (rms_counts / ADC_RES) * V_REF;
  double Irms = V_rms * (double)CALIBRATION;

  return (float)Irms;
}

#if !SIMULATION_MODE
void saveCalibration(float c) { prefs.putFloat("cal", c); }
float loadCalibration(float defaultVal) { return prefs.getFloat("cal", defaultVal); }
#else
void saveCalibration(float c) { 
  Serial.print("[SIM] Calibration saved: "); 
  Serial.println(c, 6); 
}
float loadCalibration(float defaultVal) { 
  Serial.print("[SIM] Calibration loaded: "); 
  Serial.println(defaultVal, 6); 
  return defaultVal; 
}
#endif

#if (SIMULATION_MODE && SIMULATE_WIFI && SIMULATE_TELEGRAM) || (!SIMULATION_MODE)
void sendTelegramMessage(const String &text) {
  #if SIMULATION_MODE
    Serial.print("[SIM-TELEGRAM] -> ");
    Serial.println(text);
  #else
    if (WiFi.status() != WL_CONNECTED) {
      Serial.println("TG: WiFi not connected");
      return;
    }
    Serial.print("TG -> "); Serial.println(text);
    bot.sendMessage(TELEGRAM_CHAT_ID, text, "");
  #endif
}
#endif

#if (SIMULATION_MODE && SIMULATE_WIFI) || (!SIMULATION_MODE)
void sendToWebsite(float current, String status) {
  #if SIMULATION_MODE
    Serial.print("[SIM-API] POST: ");
    Serial.print("current=");
    Serial.print(current, 4);
    Serial.print(", status=");
    Serial.println(status);
    // Optional: bisa test dengan HTTPClient juga jika SIMULATE_WIFI true
    if (SIMULATE_WIFI && WiFi.status() == WL_CONNECTED) {
      HTTPClient http;
      http.begin(API_ENDPOINT);
      http.addHeader("Content-Type", "application/json");
      String jsonData = "{";
      jsonData += "\"current\":" + String(current, 4);
      jsonData += ",\"status\":\"" + status + "\"";
      jsonData += ",\"timestamp\":" + String(millis());
      jsonData += "}";
      Serial.print("[SIM-API] Real POST: "); Serial.println(jsonData);
      int httpCode = http.POST(jsonData);
      Serial.print("[SIM-API] Response: "); Serial.println(httpCode);
      http.end();
    }
  #else
    if (WiFi.status() != WL_CONNECTED) {
      Serial.println("API: WiFi not connected");
      return;
    }
    HTTPClient http;
    http.begin(API_ENDPOINT);
    http.addHeader("Content-Type", "application/json");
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
  #endif
}
#endif

void printHelp() {
  Serial.println();
  Serial.println("=== Perintah Serial ===");
  Serial.println("  CAL <arus_A>   -> kalibrasi; contoh: CAL 0.22");
  Serial.println("  ZERO           -> atur ulang offset ADC");
  Serial.println("  SHOW           -> tampilkan nilai kalibrasi");
  Serial.println("  SCENARIO <0|1|2> -> set scenario (0=NORMAL, 1=WARNING, 2=DANGER)");
  Serial.println();
}

void setup() {
  Serial.begin(115200);
  delay(1000);
  
  Serial.println("\n\n");
  Serial.println("╔════════════════════════════════════════╗");
  Serial.println("║  LEAK SENSOR - SIMULATOR MODE          ║");
  Serial.println("╚════════════════════════════════════════╝");
  Serial.println();
  
  #if SIMULATION_MODE
    Serial.println("[SIM] Running in SIMULATION MODE");
    Serial.println("[SIM] Hardware: MOCKED");
    Serial.print("[SIM] WiFi: ");
    Serial.println(SIMULATE_WIFI ? "ENABLED" : "DISABLED");
    Serial.print("[SIM] Telegram: ");
    Serial.println(SIMULATE_TELEGRAM ? "ENABLED" : "DISABLED");
    Serial.println();
    
    sim_start_time = millis();
    sim_scenario_start = millis();
    randomSeed(analogRead(0)); // Seed random dari floating pin
    
    // Simulasi hitung offset
    Serial.println("[SIM] Calculating ADC offset...");
    delay(100);
    adc_offset = 2047.5; // Simulated offset
    Serial.print("[SIM] ADC offset: ");
    Serial.println(adc_offset, 3);
    
    CALIBRATION = loadCalibration(CALIBRATION);
    
    emaIrms = readCurrentRMS_samplesTime(50);
    
    Serial.println("[SIM] System ready!");
    Serial.println();
  #else
    analogReadResolution(12);
    Wire.begin(LCD_SDA_PIN, LCD_SCL_PIN);
    lcd.init();
    lcd.backlight();
    prefs.begin("ct_cal", false);
    CALIBRATION = loadCalibration(CALIBRATION);
    
    long sum = 0;
    const int N = 3000;
    for (int i = 0; i < N; i++) {
      sum += analogRead(SENSOR_PIN);
      delayMicroseconds(150);
    }
    adc_offset = (float)sum / (float)N;
    emaIrms = readCurrentRMS_samplesTime(50);
    
    lcd.clear();
    lcd.setCursor(0,0); lcd.print("Ready");
    lcd.setCursor(0,1); lcd.print("CAL:"); lcd.print(CALIBRATION, 4);
  #endif

  Serial.println("=== Sensor Current Monitor (SCT-013-000) ===");
  Serial.print("Loaded CAL: "); Serial.println(CALIBRATION, 6);
  Serial.print("ADC offset: "); Serial.println(adc_offset, 3);
  printHelp();

  #if (SIMULATION_MODE && SIMULATE_WIFI) || (!SIMULATION_MODE)
    #if SIMULATION_MODE
      Serial.println("[SIM] Initializing WiFi (optional)...");
    #endif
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
      Serial.println("WiFi not connected (optional in simulation mode).");
    }
  #elif !SIMULATION_MODE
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
      Serial.println("WiFi not connected.");
    }
  #endif
  
  Serial.println();
  Serial.println("=== Monitoring Started ===");
  Serial.println();
}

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
    #if SIMULATION_MODE
      adc_offset = 2047.5;
      Serial.print("[SIM] ADC offset updated: ");
      Serial.println(adc_offset, 3);
    #else
      long sum = 0;
      const int N = 3000;
      for (int i = 0; i < N; i++) {
        sum += analogRead(SENSOR_PIN);
        delayMicroseconds(150);
      }
      adc_offset = (float)sum / (float)N;
      Serial.print("ADC offset updated: ");
      Serial.println(adc_offset, 3);
    #endif

  } else if (line == "SHOW") {
    Serial.print("CAL = ");
    Serial.println(CALIBRATION, 6);
    Serial.print("ADC offset = ");
    Serial.println(adc_offset, 3);

  } else if (line.startsWith("SCENARIO")) {
    #if SIMULATION_MODE
      int i = line.indexOf(' ');
      if (i > 0) {
        String num = line.substring(i + 1);
        int sc = num.toInt();
        if (sc >= 0 && sc <= 2) {
          sim_scenario = sc;
          sim_scenario_start = millis();
          switch(sc) {
            case 0: sim_current_target = 0.008; Serial.println("[SIM] Scenario: NORMAL"); break;
            case 1: sim_current_target = 0.020; Serial.println("[SIM] Scenario: WARNING"); break;
            case 2: sim_current_target = 0.040; Serial.println("[SIM] Scenario: DANGER"); break;
          }
        } else {
          Serial.println("Scenario harus 0, 1, atau 2");
        }
      }
    #else
      Serial.println("SCENARIO hanya untuk simulation mode");
    #endif

  } else if (line == "HELP") {
    printHelp();
  } else {
    Serial.println("Perintah tidak dikenali. Ketik HELP");
  }
}

void loop() {
  handleSerialCommands();

  if (millis() - lastUpdate >= UPDATE_INTERVAL) {
    lastUpdate = millis();

    float r1 = readCurrentRMS_samplesTime(SAMPLES_TIME);
    float r2 = readCurrentRMS_samplesTime(SAMPLES_TIME);
    float r3 = readCurrentRMS_samplesTime(SAMPLES_TIME);
    float Irms_raw = median3(r1, r2, r3);

    if (Irms_raw < NOISE_THRESHOLD) Irms_raw = 0.0f;

    emaIrms = (EMA_ALPHA * Irms_raw) + ((1.0 - EMA_ALPHA) * emaIrms);

    Serial.print("Irms raw: ");
    Serial.print(Irms_raw, 4);
    Serial.print(" A, EMA: ");
    Serial.print(emaIrms, 4);
    Serial.print(" A, CAL: ");
    Serial.println(CALIBRATION, 6);

    #if SIMULATION_MODE
      mockLCDDisplay(emaIrms, "");
    #else
      lcd.setCursor(0, 0);
      lcd.print("Arus            ");
      lcd.setCursor(0, 1);
      lcd.print(String(emaIrms, 3));
      lcd.print(" A     ");
    #endif

    String status;
    if (emaIrms <= RANGE_NORMAL_MAX) status = "NORMAL";
    else if (emaIrms <= RANGE_WARNING_MAX) status = "WARNING";
    else status = "DANGER";

    #if SIMULATION_MODE
      mockLCDDisplay(emaIrms, status);
    #else
      lcd.setCursor(6, 0);
      lcd.print(status);
      lcd.print("   ");
    #endif

    #if (SIMULATION_MODE && SIMULATE_WIFI) || (!SIMULATION_MODE)
      sendToWebsite(emaIrms, status);
    #endif

    #if (SIMULATION_MODE && SIMULATE_TELEGRAM) || (!SIMULATION_MODE)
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
    #endif
  }
}
