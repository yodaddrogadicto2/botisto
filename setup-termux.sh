#!/data/data/com.termux/files/usr/bin/bash
set -e
cd "$(dirname "$0")"

pkg update -y && pkg upgrade -y
pkg install -y nodejs git termux-api
npm install
chmod +x start.sh

if [ -f .env ]; then
  read -p "Ya hay un .env. ¿Reemplazarlo? (s/n): " R
  [ "$R" != "s" ] && echo "Dejando el .env actual." && SKIP=1
fi

if [ -z "$SKIP" ]; then
  echo ""
  read -p "🔑 Token del bot de Discord: " TOKEN
  read -p "🔑 API Key del deobf: " KEY
  printf "DISCORD_TOKEN=%s\nDEOBF_KEY=%s\n" "$TOKEN" "$KEY" > .env
  echo "✅ Guardado en .env"
fi

pkill -f start.sh 2>/dev/null || true
pkill -f "node index.js" 2>/dev/null || true
nohup ./start.sh > /dev/null 2>&1 &
echo "🚀 Bot iniciado. Logs: tail -f bot.log"
