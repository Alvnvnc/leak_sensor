# Setup Cloudflare Tunnel untuk Leakage Domain

## 1. Update Config File

Pastikan file `~/.cloudflared/leakage-config.yml` sudah benar:

```bash
cat > ~/.cloudflared/leakage-config.yml << 'EOF'
tunnel: f5cf8a5b-cd8c-46ec-b1d2-d2eef5dd0d90
credentials-file: /etc/cloudflared/tunnels/f5cf8a5b-cd8c-46ec-b1d2-d2eef5dd0d90.json

ingress:
  - hostname: leakage.backsidearea.site
    service: http://localhost:6050
  - service: http_status:404
EOF
```

## 2. Pastikan Credentials File Ada

```bash
# Cek apakah file credentials ada
ls -la /etc/cloudflared/tunnels/f5cf8a5b-cd8c-46ec-b1d2-d2eef5dd0d90.json

# Jika belum ada, download dari Cloudflare Dashboard atau gunakan:
cloudflared tunnel token <TUNNEL_TOKEN>
```

## 3. Install Systemd Service

```bash
# Copy service file
sudo cp /var/www/leak_sensor/website/cloudflared-leakage.service /etc/systemd/system/

# Reload systemd
sudo systemctl daemon-reload

# Enable service (start on boot)
sudo systemctl enable cloudflared-leakage.service

# Start service
sudo systemctl start cloudflared-leakage.service

# Cek status
sudo systemctl status cloudflared-leakage.service

# Cek logs
sudo journalctl -u cloudflared-leakage -f
```

## 4. Setup DNS di Cloudflare Dashboard

1. Login ke Cloudflare Dashboard
2. Pilih domain `backsidearea.site`
3. Buka **DNS** > **Records**
4. Tambah record baru:
   - **Type**: `CNAME`
   - **Name**: `leakage`
   - **Target**: `f5cf8a5b-cd8c-46ec-b1d2-d2eef5dd0d90.cfargotunnel.com`
   - **Proxy status**: ✅ Proxied (orange cloud)
   - **TTL**: Auto
5. Klik **Save**

## 5. Verifikasi

```bash
# Cek service running
sudo systemctl status cloudflared-leakage.service

# Cek tunnel connection
sudo journalctl -u cloudflared-leakage | grep -i "connection"

# Test dari localhost
curl http://localhost:6050

# Test DNS (tunggu beberapa menit untuk propagate)
nslookup leakage.backsidearea.site
dig leakage.backsidearea.site

# Test dari browser
# Buka: https://leakage.backsidearea.site
```

## 6. Troubleshooting

### Service tidak start
```bash
# Cek error
sudo journalctl -u cloudflared-leakage -n 50

# Cek apakah cloudflared terinstall
which cloudflared
/usr/local/bin/cloudflared --version

# Test manual
cloudflared tunnel --config ~/.cloudflared/leakage-config.yml run
```

### DNS tidak resolve
- Pastikan CNAME record sudah dibuat di Cloudflare
- Pastikan tunnel ID di DNS match dengan tunnel ID di config
- Tunggu beberapa menit untuk DNS propagation
- Cek di Cloudflare Dashboard > Zero Trust > Networks > Tunnels > leakage-tunnel

### 404 Error
- Pastikan Next.js container running: `docker ps | grep leak_sensor_nextjs`
- Test localhost: `curl http://localhost:6050`
- Cek logs cloudflared: `sudo journalctl -u cloudflared-leakage -f`

## Catatan

- Service ini terpisah dari service cloudflared utama (untuk backsidearea.site)
- Setiap tunnel punya service sendiri untuk isolasi dan management yang lebih baik
- Jika perlu restart: `sudo systemctl restart cloudflared-leakage.service`
