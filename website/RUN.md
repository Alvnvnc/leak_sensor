# 🚀 Cara Menjalankan Website

## ⚠️ Penting: Lokasi Folder

Pastikan Anda berada di folder **`website`** sebelum menjalankan command!

```bash
cd website
```

## 📦 Install Dependencies (Jika Belum)

```bash
# Menggunakan npm
npm install

# Atau menggunakan pnpm
pnpm install

# Atau menggunakan yarn
yarn install
```

## 🏃 Menjalankan Development Server

### Menggunakan npm:
```bash
npm run dev
```

### Menggunakan pnpm:
```bash
pnpm dev
```

### Menggunakan yarn:
```bash
yarn dev
```

## ❌ Command yang SALAH

Jangan jalankan di root folder (`/home/alvn/Documents/playground/leak_sensor`):
```bash
# ❌ SALAH - ini akan error!
pnpm dev --webpack
```

Next.js tidak menggunakan flag `--webpack`. Command yang benar adalah:
```bash
# ✅ BENAR
cd website
npm run dev
# atau
pnpm dev
```

## 🌐 Akses Website

Setelah server berjalan, buka browser di:
- **Local**: `http://localhost:3000`
- Atau port yang ditampilkan di terminal (misalnya `http://localhost:3002`)

## 🔧 Troubleshooting

### Error: "No package.json found"
- Pastikan Anda berada di folder `website`
- Cek dengan: `ls -la` (harus ada file `package.json`)

### Error: "Port already in use"
- Next.js akan otomatis menggunakan port lain (3001, 3002, dll)
- Atau kill process yang menggunakan port 3000:
  ```bash
  lsof -ti:3000 | xargs kill -9
  ```

### Error: "Module not found"
- Install dependencies: `npm install` atau `pnpm install`

## 📝 Scripts yang Tersedia

```bash
npm run dev      # Development server
npm run build    # Build untuk production
npm run start    # Run production server
npm run lint     # Lint code
```

