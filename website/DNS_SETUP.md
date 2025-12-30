# Setup DNS untuk leaksensor.erplabdev.cloud

## Masalah
Domain `erplabdev.cloud` belum terhubung ke akun Cloudflare yang digunakan untuk cloudflared, sehingga DNS record otomatis dibuat di `backsidearea.site`.

## Solusi: Setup DNS Record Manual

### Langkah 1: Login ke Cloudflare Dashboard
1. Buka https://dash.cloudflare.com
2. Login dengan akun yang memiliki domain `erplabdev.cloud`
3. Pilih domain `erplabdev.cloud`

### Langkah 2: Tambahkan DNS Record
1. Masuk ke menu **DNS** > **Records**
2. Klik **Add record**
3. Isi dengan:
   - **Type**: `CNAME`
   - **Name**: `leaksensor`
   - **Target**: `93bddae5-2703-4f1a-bcf2-369b9b4664a1.cfargotunnel.com`
   - **Proxy status**: ✅ Proxied (orange cloud)
   - **TTL**: Auto
4. Klik **Save**

### Langkah 3: Verifikasi
Setelah DNS record dibuat, tunggu beberapa menit untuk propagasi DNS, lalu test:
```bash
dig leaksensor.erplabdev.cloud +short
# Harusnya return: 93bddae5-2703-4f1a-bcf2-369b9b4664a1.cfargotunnel.com
```

### Informasi Tunnel
- **Tunnel ID**: `93bddae5-2703-4f1a-bcf2-369b9b4664a1`
- **Tunnel Name**: `leak sensor`
- **CNAME Target**: `93bddae5-2703-4f1a-bcf2-369b9b4664a1.cfargotunnel.com`
- **Local Service**: `http://localhost:6250`

## Catatan
- Pastikan domain `erplabdev.cloud` sudah terhubung ke akun Cloudflare yang sama
- Jika domain belum terhubung, hubungkan terlebih dahulu di Cloudflare Dashboard
- Setelah DNS record dibuat, akses https://leaksensor.erplabdev.cloud akan otomatis ter-route ke tunnel

