# AYKO BOT Website

Premium dark-purple landing page starter for AYKO BOT.

## Files
- `index.html` — website sections and dashboard preview
- `styles.css` — responsive premium UI
- `script.js` — mobile navigation and command filters

## Deploy with Vercel
1. Upload these files to the root of your `AYKO-BOT-WEBSITE` GitHub repository.
2. Open https://vercel.com and import the repository.
3. Framework preset: **Other**.
4. Build command: leave empty.
5. Output directory: `.` (or leave default if Vercel detects static files).
6. Deploy.

## Before launch
- Replace `YOUR_CLIENT_ID` in the Discord invite URL in `index.html` with the bot's real Application ID.
- Replace the invite permissions with the exact permissions your bot needs. Do not grant Administrator unless genuinely required.
- Add your real support server link and confirm the command list matches the deployed bot.

## Important: Dashboard status
The dashboard section in this first version is a visual preview only. A real dashboard requires Discord OAuth2 login, a backend, secure environment variables, and server-side permission checks. Never put a Discord client secret or bot token in frontend files or GitHub.
