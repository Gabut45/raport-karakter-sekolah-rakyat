// Pengganti fungsi server Zite: semua data dibaca/ditulis langsung ke Supabase.
import { supabase } from './supabase';
import { buatNamaFile, raportHtml, type RaportData } from './raport-html';

type Row = Record<string, unknown> & { id: string };
const s = (v: unknown) => (typeof v === 'string' ? v : '');
function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data;
}

export function toRaport(r: Row): RaportData & { id: string } {
  return {
    id: r.id,
    namaFile: s(r.nama_file), namaSiswa: s(r.nama_siswa), kelasSiswa: s(r.kelas_siswa), namaWaliAsuh: s(r.nama_wali_asuh),
    bulan: Number(r.bulan) || 1, tahun: Number(r.tahun) || new Date().getFullYear(),
    disiplin: s(r.disiplin), tanggungJawab: s(r.tanggung_jawab), kejujuran: s(r.kejujuran), kerjaSama: s(r.kerja_sama),
    kepedulian: s(r.kepedulian), kemandirian: s(r.kemandirian), kesopanan: s(r.kesopanan),
    halamanAwal: Number(r.halaman_awal) || 16,
    kebiasaanBaik: s(r.kebiasaan_baik), catatanWaliAsuh: s(r.catatan_wali_asuh),
  };
}

export async function listSiswa() {
  const rows = check(await supabase.from('siswa').select('id,nama,kelas,jenjang').order('nama').limit(5000)) as Row[];
  return rows.map(r => ({ id: r.id, nama: s(r.nama), kelas: s(r.kelas), jenjang: s(r.jenjang) }));
}

export async function listWaliAsuh() {
  const rows = check(await supabase.from('wali_asuh').select('id,nama_lengkap,asrama').order('nama_lengkap').limit(5000)) as Row[];
  return rows.map(r => ({ id: r.id, nama: s(r.nama_lengkap), asrama: s(r.asrama) }));
}

export async function listRaport({ data }: { data: { wali?: string; bulan?: number; tahun?: number } }) {
  let q = supabase.from('raport_karakter').select('*');
  if (data.wali) q = q.eq('nama_wali_asuh', data.wali);
  if (data.bulan) q = q.eq('bulan', data.bulan);
  if (data.tahun) q = q.eq('tahun', data.tahun);
  const rows = check(await q.order('tahun', { ascending: false }).order('bulan', { ascending: false }).order('nama_siswa').limit(5000)) as Row[];
  return rows.map(toRaport);
}

export async function getRaport({ data }: { data: { id: string } }) {
  const row = check(await supabase.from('raport_karakter').select('*').eq('id', data.id).maybeSingle()) as Row | null;
  return row ? toRaport(row) : null;
}

type Input = Omit<RaportData, 'namaFile'> & { id?: string };
export async function saveRaport({ data }: { data: Input }) {
  const { id, ...v } = data;
  const record = {
    nama_file: buatNamaFile(v.namaSiswa, v.bulan, v.tahun),
    nama_siswa: v.namaSiswa, kelas_siswa: v.kelasSiswa, nama_wali_asuh: v.namaWaliAsuh,
    bulan: v.bulan, tahun: v.tahun, halaman_awal: v.halamanAwal,
    disiplin: v.disiplin, tanggung_jawab: v.tanggungJawab, kejujuran: v.kejujuran, kerja_sama: v.kerjaSama,
    kepedulian: v.kepedulian, kemandirian: v.kemandirian, kesopanan: v.kesopanan,
    kebiasaan_baik: v.kebiasaanBaik, catatan_wali_asuh: v.catatanWaliAsuh,
  };
  if (id) {
    check(await supabase.from('raport_karakter').update(record).eq('id', id));
    return { id };
  }
  const row = check(await supabase.from('raport_karakter').insert(record).select('id').single()) as { id: string };
  return { id: row.id };
}

export async function deleteRaport({ data }: { data: { id: string } }) {
  check(await supabase.from('raport_karakter').delete().eq('id', data.id));
}

export async function addSiswa({ data }: { data: { nama: string; kelas?: string } }) {
  const row = check(await supabase.from('siswa').insert({ nama: data.nama.trim(), kelas: data.kelas ?? '' }).select('id').single()) as { id: string };
  return { id: row.id, nama: data.nama.trim(), kelas: data.kelas ?? '', jenjang: '' };
}

export async function addWaliAsuh({ data }: { data: { nama: string } }) {
  const row = check(await supabase.from('wali_asuh').insert({ nama_lengkap: data.nama.trim() }).select('id').single()) as { id: string };
  return { id: row.id, nama: data.nama.trim(), asrama: '' };
}

/** Membuka raport di tab baru lalu memunculkan dialog cetak (pilih "Simpan sebagai PDF"). */
export function cetakRaport(r: RaportData) {
  const w = window.open('', '_blank');
  if (!w) throw new Error('Pop-up diblokir browser. Izinkan pop-up untuk situs ini.');
  w.document.open();
  w.document.write(raportHtml(r).replace('<head>', `<head><title>${r.namaFile.replace(/[<>&"]/g, '')}</title>`));
  w.document.close();
  w.onload = () => setTimeout(() => w.print(), 300);
}
