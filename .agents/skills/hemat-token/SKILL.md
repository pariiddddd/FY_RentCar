---
name: hemat-token
description: Aturan kerja hemat token untuk setiap tugas coding. Gunakan selalu saat membaca file, mengedit kode, menjalankan perintah, mencari bug, dan melapor hasil. Tujuan: kuota tidak cepat habis tanpa menurunkan kualitas.
---

# Hemat Token

Konteks adalah sumber daya terbatas. Setiap file yang dibaca, log yang dicetak, dan kalimat yang ditulis memakai kuota. Kerjakan dengan jumlah konteks sekecil mungkin yang masih cukup untuk hasil yang benar.

## 1. Membaca
- Cari dulu (grep/glob), baru baca. Jangan membuka seluruh file atau folder untuk "memahami proyek".
- File lebih dari 200 baris: baca hanya bagian yang relevan (offset dan limit). Jangan pernah membaca ulang file yang sudah ada di konteks.
- Jangan membaca: node_modules, .next, dist, build, lockfile, file hasil generate, gambar dan zip, folder /prototype/screenshots (kecuali saya minta).
- /prototype hanya acuan tampilan. Buka satu bagian saja sesuai halaman yang sedang dikerjakan, jangan seluruh src/App.tsx.

## 2. Menulis dan mengedit
- Ubah file dengan edit kecil pada baris yang berubah. Jangan menulis ulang seluruh file.
- Kerjakan satu tahap atau satu fitur per giliran. Jangan melompat ke tahap berikutnya.
- Jangan menambah fitur, refactor, dependensi, atau komentar di luar permintaan.
- Pakai ulang komponen dan fungsi yang sudah ada sebelum membuat yang baru.
- Satu perintah gabungan lebih baik daripada banyak perintah kecil yang berurutan.

## 3. Perintah dan log
- Batasi output: tambahkan | tail -n 30, --silent, atau --reporter=dot pada perintah panjang.
- Jalankan hanya tes yang terkait perubahan (satu file atau satu pola nama), bukan seluruh suite, sampai akhir tahap.
- Jangan menjalankan dev server, build penuh, atau instal ulang paket berulang kali tanpa alasan. Setelah gagal, baca error pertama dan perbaiki, jangan mengulang perintah yang sama.
- Hentikan setelah 2 percobaan gagal pada masalah yang sama. Jelaskan dugaan penyebab dalam 3 kalimat, lalu tanya saya.

## 4. Browser dan screenshot
- Jangan memakai browser atau screenshot untuk hal yang bisa dicek lewat kode atau tes.
- Bila perlu, ambil satu screenshot di akhir tahap, pada halaman yang diubah saja.

## 5. Perencanaan dan pelaporan
- Tugas kecil (satu file, bug jelas): langsung kerjakan, tanpa rencana panjang.
- Tugas besar: rencana maksimal 10 baris, lalu tunggu persetujuan.
- Laporan akhir maksimal 8 baris: apa yang berubah, file yang disentuh, cara mengujinya, dan hal yang belum selesai. Jangan menyalin kode atau mengulang isi permintaan.
- Jangan mengulang penjelasan yang sudah saya setujui.

## 6. Bila konteks panjang
- Di akhir tiap tahap, tulis ringkasan keputusan dan status ke PROGRESS.md (maks 20 baris). Saya akan membuka percakapan baru dan Anda cukup membaca PROGRESS.md.
- Jika konteks sudah panjang dan tugas berganti, sarankan saya memulai percakapan baru.
