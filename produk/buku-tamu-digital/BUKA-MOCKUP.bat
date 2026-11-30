@echo off
rem Klik dua kali file ini untuk membuka mockup Buku Tamu Digital di browser.
rem Jendela kecil "python" yang muncul adalah server lokal; tutup jendela itu kalau sudah selesai mencoba.
cd /d "%~dp0.."
start "Server mockup Buku Tamu (tutup kalau selesai)" /min python -m http.server 8080 --bind 127.0.0.1
timeout /t 2 /nobreak >nul
start "" "http://localhost:8080/buku-tamu-digital/coba/index.html"
