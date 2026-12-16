import type { RaportData } from './raport-html';

type Row = { id: string } & Partial<Record<keyof RaportData, unknown>>;

export function toRaport(r: Row): RaportData & { id: string } {
  const s = (v: unknown) => (typeof v === 'string' ? v : '');
  return {
    id: r.id,
    namaFile: s(r.namaFile),
    namaSiswa: s(r.namaSiswa),
    kelasSiswa: s(r.kelasSiswa),
    namaWaliAsuh: s(r.namaWaliAsuh),
    bulan: Number(r.bulan) || 1,
    tahun: Number(r.tahun) || new Date().getFullYear(),
    disiplin: s(r.disiplin), tanggungJawab: s(r.tanggungJawab), kejujuran: s(r.kejujuran),
    kerjaSama: s(r.kerjaSama), kepedulian: s(r.kepedulian), kemandirian: s(r.kemandirian),
    kesopanan: s(r.kesopanan),
    halamanAwal: Number(r.halamanAwal) || 16,
    kebiasaanBaik: s(r.kebiasaanBaik),
    catatanWaliAsuh: s(r.catatanWaliAsuh),
  };
}
