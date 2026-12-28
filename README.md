# froge's pond 🐸

A personal website that is a tiny pixel pond in Porto. A frog called Froge lives in it.

- Lily pads as navigation, with a frog that jumps between them
- Live online status and current YouTube Music song, sent by a small Windows script
- Visit counter, one firefly per unique visitor, and global frog petting
- Porto's real time, weather, sunrise and sunset
- Projects pulled from GitHub
- São João mode every June: sky lanterns, fireworks and toy hammers

Plain HTML, CSS and JavaScript on the front, Node on the back. **No dependencies.**

## Run it locally

Needs Node 24 or newer.

```sh
cp .env.example .env
npm start          # http://localhost:4173
npm test
```

On localhost there is a "preview" panel to try the weather, time of day, status and São João.

## Project layout

```
public/    the website (HTML, CSS, JavaScript)
server/    web server, API and SQLite database
agent/     Windows script that reports status and music
deploy/    systemd, Caddy and nginx examples
test/      API tests
```

Texts about me live in `public/js/config.js`.

## Deploy to a Linux VPS

With Node 24+ installed and a domain pointing to the server:

```sh
sudo useradd --system --home /opt/pond --shell /usr/sbin/nologin pond
sudo git clone https://github.com/asumaio/froge-pond.git /opt/pond
cd /opt/pond
sudo cp .env.example .env          # set TRUST_PROXY=1
sudo mkdir -p .data
sudo chown pond:pond .data
sudo chmod 700 .data
sudo cp deploy/pond.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now pond
```

Then put a reverse proxy with HTTPS in front, using `deploy/Caddyfile` or `deploy/nginx.conf`.

### Automatic updates

To have the VPS pull new commits from `main` every 2 minutes and restart the site, run once on the server:

```bash
cd /opt/pond && sudo git pull && sudo bash deploy/install-autoupdate.sh
```

Check it with `systemctl list-timers pond-update.timer` and `journalctl -u pond-update`. Changes to the files in `deploy/` are not applied automatically; run the installer again. Anything pushed to `main` ends up running on the server, so protect the GitHub account with two-factor authentication.

### Backups

The server copies the database to `.data/backups/` once a day and keeps the last 14 copies. They live on the same disk as the site, so copy one somewhere else now and then. To restore a copy, on the server:

```bash
cd /opt/pond
sudo systemctl stop pond
sudo rm -f .data/pond.sqlite-wal .data/pond.sqlite-shm
sudo cp .data/backups/pond-YYYY-MM-DD.sqlite .data/pond.sqlite
sudo chown pond:pond .data/pond.sqlite
sudo systemctl start pond
```

## Status script (Windows)

1. Copy `agent/config.example.json` to `agent/config.json`.
2. Set `url` to your site.
3. Set `token` to the server's token: `sudo cat /opt/pond/.data/agent-token`.
4. Test it: `powershell -ExecutionPolicy Bypass -File agent\pond-agent.ps1`
5. Start it with Windows: `powershell -ExecutionPolicy Bypass -File agent\install.ps1`

Only media from the apps listed in `apps` leaves the PC. The default is the YouTube Music
app installed from Chrome. To find another app's ID, run this in Windows PowerShell while it plays:

```powershell
. .\agent\media.ps1; Get-MediaSessions
```

## Privacy and secrets

- `.env`, `.data/` and `agent/config.json` hold secrets and data, and are ignored by Git.
- Visitors are stored as a keyed hash of IP and browser, never the IP itself. No cookies.
- The page loads two fonts from Google Fonts.

## Credits

Inspired by the personal sites of the old web, especially [dimden.dev](https://dimden.dev).
The art and code here are original.

## License

[MIT](LICENSE)
