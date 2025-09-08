# TikTok Bot

Bot sederhana untuk berinteraksi dengan video TikTok berdasarkan username target.

## Cara Kerja

1. Masukkan username target
2. Bot akan membuka profil user tersebut
3. Menampilkan daftar video yang tersedia
4. Pilih video yang ingin diproses
5. Bot akan otomatis:
   - Membuka video
   - Menonton video (5 detik)
   - Like video
   - Menampilkan statistik video

## Instalasi

1. Install dependencies:
```bash
npm install
```

2. Jalankan bot:
```bash
npm start
```

## Penggunaan

1. Jalankan `npm start`
2. Masukkan username target (tanpa @)
3. Pilih video yang ingin diproses:
   - Masukkan nomor video (1, 2, 3, dst)
   - Ketik "all" untuk memproses semua video
   - Ketik "preview [nomor]" untuk melihat detail video
4. Bot akan otomatis memproses video yang dipilih

## Contoh Penggunaan

```
🤖 TikTok Bot
=============
Masukkan username target (tanpa @): username_target
📱 Going to @username_target profile...
✅ Opened @username_target profile
🔍 Getting user videos...
📹 Found 15 videos

📹 Video yang tersedia:
========================================
1. [7123456789...] Amazing dance video with trending music...
   👁️  1.2M views
----------------------------------------
2. [7123456790...] Funny comedy skit about daily life...
   👁️  850K views
----------------------------------------
3. [7123456791...] Tutorial: How to make perfect coffee...
   👁️  450K views
----------------------------------------
...
16. 🎬 Semua video (15 video)
========================================

Pilih video (nomor, "all", atau "preview [nomor]" untuk melihat detail): preview 1

🔍 Preview Video 1:
========================================
📝 Description: Amazing dance video with trending music...
🆔 Video ID: 7123456789...
👁️ Views: 1.2M views
🔗 URL: https://www.tiktok.com/@username/video/7123456789...

📡 Loading video details...

📊 Detailed Stats:
   👁️ Views: 1.2M
   ❤️ Likes: 45.3K
   💬 Comments: 2.1K
   📤 Shares: 8.5K
   👤 Author: @username_target
   🎵 Music: Trending Song - Artist Name
   🏷️ Hashtags: #dance, #trending, #viral, #fyp

========================================
💡 Gunakan perintah ini untuk memproses video:
   Pilih video: 1
========================================
```

## Fitur

- ✅ Input username target
- ✅ Menampilkan daftar video dengan detail (ID, deskripsi, views)
- ✅ Preview video untuk melihat detail lengkap
- ✅ Pilih video spesifik atau semua video
- ✅ Auto like video
- ✅ Menampilkan statistik lengkap (views, likes, comments, shares, author, music, hashtags)
- ✅ Delay otomatis antar video
- ✅ Konfirmasi sebelum memproses banyak video

## Requirements

- Node.js
- Chrome/Chromium browser

## Dependencies

- puppeteer
- puppeteer-extra
- puppeteer-extra-plugin-stealth
