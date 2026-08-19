# MikroTik Hotspot Self-Registration

User isi form (nama + no HP) → server otomatis bikin akun hotspot unik di router MikroTik lo via API.

## 1. Setup MikroTik

Di Winbox / terminal MikroTik:

```
/ip service
set api port=8728 disabled=no

/user add name=api-register password=PASSWORD_KUAT group=write
```

**PENTING - keamanan:**
- Jangan pakai user `admin` untuk API. Buat user baru khusus (`api-register`) dengan group `write` saja (bukan `full`).
- Router harus bisa diakses dari internet supaya Vercel bisa connect. Caranya salah satu:
  - Port forward port 8728 di modem/ISP ke router (paling gampang, tapi risiko dibruteforce - wajib password kuat + batasi source IP kalau bisa).
  - Atau lebih aman: pakai tunnel (Cloudflare Tunnel / ZeroTier / Tailscale) supaya API nggak exposed langsung ke publik.
- Tambahkan firewall rule untuk membatasi akses ke port API hanya dari IP tertentu kalau memungkinkan.

## 2. Deploy ke Vercel (gratis)

1. Bikin akun di vercel.com (bisa login pakai GitHub).
2. Upload folder ini ke GitHub repo baru (atau drag-drop lewat Vercel CLI / dashboard "Import Project").
3. Di Vercel Dashboard → project lo → **Settings → Environment Variables**, tambahkan:
   - `MIKROTIK_HOST`
   - `MIKROTIK_PORT` (biasanya 8728)
   - `MIKROTIK_USER`
   - `MIKROTIK_PASS`
   - `MIKROTIK_PROFILE` (nama hotspot user profile yang mau dipakai, misal `default`)
4. Klik **Deploy**.
5. Selesai — Vercel kasih URL publik (misal `nama-project.vercel.app`), itu link registrasinya.

## 3. Redirect dari Hotspot MikroTik (opsional)

Kalau mau user diarahkan ke halaman ini pas connect WiFi, edit `login.html` di folder Hotspot (Files router) supaya ada tombol/link ke URL Vercel lo, atau set walled garden supaya domain Vercel bisa diakses sebelum login.

## Struktur file

```
mikrotik-register/
├── api/register.js      -> serverless function, proses ke MikroTik
├── public/index.html    -> halaman form registrasi
├── package.json
└── .env.example
```

## Testing lokal (opsional, butuh Node.js + Vercel CLI)

```
npm install -g vercel
npm install
vercel dev
```
