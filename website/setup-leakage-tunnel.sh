#!/bin/bash

# Script untuk setup Cloudflare Tunnel untuk Leakage Domain
# Usage: sudo bash setup-leakage-tunnel.sh

set -e

TUNNEL_ID="f5cf8a5b-cd8c-46ec-b1d2-d2eef5dd0d90"
CONFIG_DIR="/root/.cloudflared"
CONFIG_FILE="$CONFIG_DIR/leakage-config.yml"
CREDENTIALS_FILE="/etc/cloudflared/tunnels/${TUNNEL_ID}.json"
SERVICE_FILE="/etc/systemd/system/cloudflared-leakage.service"

echo "🚀 Setting up Cloudflare Tunnel for Leakage Domain..."

# 1. Buat config file
echo "📝 Creating config file..."
mkdir -p "$CONFIG_DIR"
cat > "$CONFIG_FILE" << EOF
tunnel: ${TUNNEL_ID}
credentials-file: ${CREDENTIALS_FILE}

ingress:
  - hostname: leakage.backsidearea.site
    service: http://localhost:6050
  - service: http_status:404
EOF

echo "✅ Config file created: $CONFIG_FILE"

# 2. Cek credentials file
echo "🔐 Checking credentials file..."
if [ ! -f "$CREDENTIALS_FILE" ]; then
    echo "⚠️  WARNING: Credentials file not found: $CREDENTIALS_FILE"
    echo "   Please download it from Cloudflare Dashboard or use:"
    echo "   cloudflared tunnel token <TUNNEL_TOKEN>"
    echo ""
    read -p "Continue anyway? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
else
    echo "✅ Credentials file found: $CREDENTIALS_FILE"
fi

# 3. Install service
echo "⚙️  Installing systemd service..."
cp "$(dirname "$0")/cloudflared-leakage.service" "$SERVICE_FILE"
chmod 644 "$SERVICE_FILE"

echo "✅ Service file installed: $SERVICE_FILE"

# 4. Reload systemd
echo "🔄 Reloading systemd..."
systemctl daemon-reload

# 5. Enable service
echo "🔌 Enabling service..."
systemctl enable cloudflared-leakage.service

# 6. Start service
echo "▶️  Starting service..."
systemctl start cloudflared-leakage.service

# 7. Check status
echo ""
echo "📊 Service status:"
systemctl status cloudflared-leakage.service --no-pager -l

echo ""
echo "✅ Setup complete!"
echo ""
echo "📋 Next steps:"
echo "1. Setup DNS record di Cloudflare Dashboard:"
echo "   - Type: CNAME"
echo "   - Name: leakage"
echo "   - Target: ${TUNNEL_ID}.cfargotunnel.com"
echo "   - Proxy: ✅ Proxied (orange cloud)"
echo ""
echo "2. Check logs:"
echo "   sudo journalctl -u cloudflared-leakage -f"
echo ""
echo "3. Check status:"
echo "   sudo systemctl status cloudflared-leakage.service"
echo ""
