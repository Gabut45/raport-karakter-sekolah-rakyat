-- Jalankan di Supabase: SQL Editor > New query > tempel > Run
create extension if not exists pgcrypto;

create table if not exists wali_asuh (
  id uuid primary key default gen_random_uuid(),
  nama_lengkap text not null,
  asrama text,
  created_at timestamptz default now()
);

create table if not exists siswa (
  id uuid primary key default gen_random_uuid(),
  nama text not null,
  kelas text,
  jenjang text,
  nisn text,
  created_at timestamptz default now()
);

create table if not exists raport_karakter (
  id uuid primary key default gen_random_uuid(),
  nama_file text,
  nama_siswa text not null,
  kelas_siswa text,
  nama_wali_asuh text not null,
  bulan int not null,
  tahun int not null,
  halaman_awal int default 16,
  disiplin text, tanggung_jawab text, kejujuran text, kerja_sama text,
  kepedulian text, kemandirian text, kesopanan text,
  kebiasaan_baik text,
  catatan_wali_asuh text,
  created_at timestamptz default now()
);

-- Aplikasi dipakai tanpa login: izinkan akses baca/tulis lewat anon key.
alter table wali_asuh enable row level security;
alter table siswa enable row level security;
alter table raport_karakter enable row level security;
drop policy if exists "akses publik" on wali_asuh;
drop policy if exists "akses publik" on siswa;
drop policy if exists "akses publik" on raport_karakter;
create policy "akses publik" on wali_asuh for all to anon using (true) with check (true);
create policy "akses publik" on siswa for all to anon using (true) with check (true);
create policy "akses publik" on raport_karakter for all to anon using (true) with check (true);
