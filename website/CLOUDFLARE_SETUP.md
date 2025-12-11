# Cloudflare Tunnel Setup untuk Leakage Domain

## Masalah yang Ditemukan

1. **404 Error pada static assets** (`/_next/static/css/...`)
   - Next.js config perlu disesuaikan untuk bekerja di belakang proxy/tunnel
   - Static assets harus di-copy dengan benar di Dockerfile

2. **Multiple tunnels dalam satu config**
   - Seharusnya satu tunnel satu config untuk menghindari konflik
   - Domain lain perlu tunnel terpisah

3. **Chart dimension errors**
   - ResponsiveContainer memerlukan parent dengan dimensi eksplisit
   - Sudah diperbaiki dengan menambahkan minWidth dan minHeight

## Setup Cloudflared untuk Leakage Domain

### 1. Buat Config File Baru

Buat file config khusus untuk leakage domain:

```bash
sudo nano /etc/cloudflared/tunnels/leakage-config.yml
```

Atau jika menggunakan user config:

```bash
nano ~/.cloudflared/leakage-config.yml
```

Isi dengan:

```yaml
tunnel: 632a212a-b56c-4820-87cf-ecdc7cb192db
credentials-file: /etc/cloudflared/tunnels/632a212a-b56c-4820-87cf-ecdc7cb192db.json

ingress:
  - hostname: leakage.backsidearea.site
    service: http://localhost:6050
  - service: http_status:404
```

### 2. Verifikasi Tunnel di Cloudflare Dashboard

1. Login ke Cloudflare Dashboard
2. Pilih domain `backsidearea.site`
3. Buka **Zero Trust** > **Networks** > **Tunnels**
4. Pastikan tunnel `632a212a-b56c-4820-87cf-ecdc7cb192db` ada dan aktif
5. Jika ada tunnel duplikat atau error, hapus yang tidak perlu
6. Pastikan hanya satu config yang menggunakan tunnel ini

### 3. Setup Tunnel untuk Domain Lain (Opsional)

Jika perlu handle `backsidearea.site` dan `www.backsidearea.site`, buat tunnel dan config terpisah:

```bash
# Buat tunnel baru
cloudflared tunnel create backsidearea-main

# Buat config terpisah
sudo nano /etc/cloudflared/tunnels/backsidearea-config.yml
```

Config untuk domain lain:

```yaml
tunnel: <TUNNEL_ID_BARU>
credentials-file: /etc/cloudflared/tunnels/<TUNNEL_ID_BARU>.json

ingress:
  - hostname: backsidearea.site
    service: http://app:3697
  - hostname: www.backsidearea.site
    service: http://app:3697
  - service: http_status:404
```

### 4. Jalankan Tunnel

#### Jika menggunakan systemd service:

```bash
# Edit service file
sudo nano /etc/systemd/system/cloudflared.service

# Pastikan ExecStart menggunakan config yang benar:
ExecStart=/usr/local/bin/cloudflared tunnel --config /etc/cloudflared/tunnels/leakage-config.yml run

# Reload dan restart
sudo systemctl daemon-reload
sudo systemctl restart cloudflared
sudo systemctl status cloudflared
```

#### Jika menjalankan manual:

```bash
cloudflared tunnel --config /etc/cloudflared/tunnels/leakage-config.yml run
```

### 5. Verifikasi

1. Pastikan Next.js container berjalan di port 6050:
   ```bash
   docker ps | grep leak_sensor_nextjs
   curl http://localhost:6050
   ```

2. Test dari browser:
   - Buka `https://leakage.backsidearea.site`
   - Cek browser console untuk error 404
   - Pastikan static assets ter-load (`/_next/static/...`)

3. Cek logs cloudflared:
   ```bash
   sudo journalctl -u cloudflared -f
   # atau
   cloudflared tunnel --config /path/to/config.yml run
   ```

## Troubleshooting

### Static Assets 404

1. **Pastikan Next.js config sudah benar**:
   - `assetPrefix: undefined` (tidak menggunakan prefix)
   - `basePath: ''` (kosong)

2. **Rebuild Docker image**:
   ```bash
   cd /var/www/leak_sensor/website
   docker-compose build nextjs
   docker-compose up -d nextjs
   ```

3. **Cek apakah static files ter-copy**:
   ```bash
   docker exec leak_sensor_nextjs ls -la .next/static
   ```

### Chart Dimension Errors

Sudah diperbaiki dengan:
- Menambahkan `minWidth: '0'` dan `minHeight` pada container
- Membungkus ResponsiveContainer dengan div yang punya dimensi eksplisit

### Tunnel Error/Conflict

1. **Hapus tunnel duplikat di Cloudflare Dashboard**
2. **Pastikan hanya satu process cloudflared yang running**:
   ```bash
   ps aux | grep cloudflared
   sudo pkill cloudflared
   ```
3. **Restart dengan config yang benar**

## Catatan Penting

- **Satu tunnel = satu config file** untuk menghindari konflik
- **HTTPS di-handle otomatis** oleh Cloudflare Tunnel, tidak perlu konfigurasi khusus
- **Static assets** harus di-route dengan benar oleh Next.js
- **Port 6050** harus accessible dari localhost (tidak perlu expose ke internet)
