#!/data/data/com.termux/files/usr/bin/bash
# Mantiene el bot vivo: si se cae, lo reinicia
cd "$(dirname "$0")"
command -v termux-wake-lock >/dev/null && termux-wake-lock
while true; do
  node index.js >> bot.log 2>&1
  echo "[$(date)] Bot caído, reiniciando en 5s..." >> bot.log
  sleep 5
done
