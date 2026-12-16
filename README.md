# Raport Karakter Sekolah Rakyat (versi mandiri)

Aplikasi React + Vite + Supabase, siap di-deploy ke **Cloudflare Pages**.

## 1. Siapkan Supabase
1. Buat project di https://supabase.com
2. Buka **SQL Editor**, jalankan isi `supabase/schema.sql` (membuat tabel).
3. Jalankan isi `supabase/data.sql` (data wali asuh, siswa, dan raport yang sudah ada).
4. Buka **Project Settings > API**, salin **Project URL** dan **anon public key**.

## 2. Deploy di Cloudflare Pages
- Framework preset: **None** (atau Vite)
- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: kosong (root repo)
- Environment variables (Production & Preview):
  - `VITE_SUPABASE_URL` = Project URL
  - `VITE_SUPABASE_ANON_KEY` = anon public key

Setelah variabel diisi, klik **Retry deployment**.

## Menjalankan di komputer
```
npm install
cp .env.example .env   # isi nilainya
npm run dev
```

## Catatan
- Tanpa login: siapa pun yang tahu alamat situs bisa mengisi/melihat/menghapus raport.
- Tombol unduh PDF membuka halaman raport A5 landscape lalu dialog cetak. Pilih **Simpan sebagai PDF**, ukuran kertas A5, orientasi lanskap, margin **None**, dan centang **Background graphics**.
