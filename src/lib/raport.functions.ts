import { z } from 'zod';
import { signedInFn, ZiteError } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { ZitePdf } from 'zitejs/pdf';
import { buatNamaFile, raportHtml, type RaportData } from './raport-html';
import { toRaport } from './raport.server';

export const listSiswa = signedInFn({ method: 'GET', description: 'Daftar semua siswa untuk pencarian cepat' }).handler(async () => {
  const { records } = await zite.siswa.findAll({ limit: 2000, sort: [{ field: 'nama', direction: 'asc' }] });
  return records.map(r => ({ id: r.id, nama: r.nama ?? '', kelas: r.kelas ?? '', jenjang: r.jenjang ?? '' }));
});

export const listWaliAsuh = signedInFn({ method: 'GET', description: 'Daftar semua wali asuh untuk pencarian cepat' }).handler(async () => {
  const { records } = await zite.waliAsuh.findAll({ limit: 2000, sort: [{ field: 'namaLengkap', direction: 'asc' }] });
  return records.map(r => ({ id: r.id, nama: r.namaLengkap ?? '', asrama: r.asrama ?? '' }));
});

export const listRaport = signedInFn({ method: 'GET', description: 'Riwayat raport karakter dengan filter wali asuh, bulan, tahun' })
  .validator(z.object({ wali: z.string().optional(), bulan: z.number().optional(), tahun: z.number().optional() }))
  .handler(async ({ data }) => {
    const { records } = await zite.raportKarakter.findAll({
      filters: { namaWaliAsuh: data.wali, bulan: data.bulan, tahun: data.tahun },
      sort: [{ field: 'tahun', direction: 'desc' }, { field: 'bulan', direction: 'desc' }, { field: 'namaSiswa', direction: 'asc' }],
      limit: 2000,
    });
    return records.map(toRaport);
  });

export const getRaport = signedInFn({ method: 'GET', description: 'Satu raport karakter' })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    const r = await zite.raportKarakter.findOne({ id: data.id });
    return r ? toRaport(r) : null;
  });

const nilai = z.string().min(1);
const raportInput = z.object({
  id: z.string().optional(),
  namaSiswa: z.string().min(1),
  kelasSiswa: z.string(),
  namaWaliAsuh: z.string().min(1),
  bulan: z.number().int().min(1).max(12),
  tahun: z.number().int(),
  halamanAwal: z.number().int().min(1),
  disiplin: nilai, tanggungJawab: nilai, kejujuran: nilai, kerjaSama: nilai,
  kepedulian: nilai, kemandirian: nilai, kesopanan: nilai,
  kebiasaanBaik: z.string(),
  catatanWaliAsuh: z.string(),
});

export const saveRaport = signedInFn({ method: 'POST', description: 'Menyimpan raport karakter baru atau hasil edit' })
  .validator(raportInput)
  .handler(async ({ data, context }) => {
    const { id, ...rest } = data;
    const record = { ...rest, namaFile: buatNamaFile(rest.namaSiswa, rest.bulan, rest.tahun) };
    if (id) {
      const existing = await zite.raportKarakter.findOne({ id });
      if (!existing) throw new ZiteError('NOT_FOUND', 'Raport tidak ditemukan');
      await zite.raportKarakter.update({ id, record });
      return { id };
    }
    const created = await zite.raportKarakter.create({ record: { ...record, dibuatOleh: context.user.id } });
    return { id: created.id };
  });

export const deleteRaport = signedInFn({ method: 'POST', description: 'Menghapus raport karakter' })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    await zite.raportKarakter.delete({ id: data.id });
  });

export const pdfRaport = signedInFn({ method: 'POST', description: 'Membuat PDF raport karakter (A5 landscape)' })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    const r = await zite.raportKarakter.findOne({ id: data.id });
    if (!r) throw new ZiteError('NOT_FOUND', 'Raport tidak ditemukan');
    const raport: RaportData = toRaport(r);
    return ZitePdf.renderHtml({ html: raportHtml(raport), filename: `${raport.namaFile.replace(/[\\/:*?"<>|]/g, '')}.pdf` });
  });

export const addSiswa = signedInFn({ method: 'POST', description: 'Menambah siswa baru dari kolom pencarian' })
  .validator(z.object({ nama: z.string().trim().min(1), kelas: z.string().optional() }))
  .handler(async ({ data }) => {
    const r = await zite.siswa.create({ record: { nama: data.nama, kelas: data.kelas ?? '' } });
    return { id: r.id, nama: data.nama, kelas: data.kelas ?? '', jenjang: '' };
  });

export const addWaliAsuh = signedInFn({ method: 'POST', description: 'Menambah wali asuh baru dari kolom pencarian' })
  .validator(z.object({ nama: z.string().trim().min(1) }))
  .handler(async ({ data }) => {
    const r = await zite.waliAsuh.create({ record: { namaLengkap: data.nama } });
    return { id: r.id, nama: data.nama, asrama: '' };
  });
