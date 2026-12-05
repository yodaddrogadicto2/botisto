# Bot Discord /deobf

## En Termux
```bash
pkg install git -y
git clone TU_REPO_DE_GITHUB
cd NOMBRE_DEL_REPO
bash setup-termux.sh   # te pide token y key y lo inicia solo
```
Ver logs: `tail -f bot.log`
Detener: `pkill -f start.sh; pkill -f "node index.js"`

## Para que no se apague
- Ajustes de Android → Batería → Termux → **Sin restricciones**.
- Instala **Termux:API** (el wake-lock ya lo usa `start.sh`).
- Deja la notificación de Termux fijada.

## Discord Developer Portal
Crea la app → Bot → copia el token. Invita con scopes `bot` y `applications.commands`.
