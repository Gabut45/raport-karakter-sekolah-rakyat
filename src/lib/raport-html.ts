import { LOGO_KEMENSOS, LOGO_SR } from './logos';

export const NILAI = ['Sangat Baik', 'Baik', 'Cukup', 'Perlu Bimbingan'] as const;

export const ASPEK = [
  { key: 'disiplin', label: 'Disiplin' },
  { key: 'tanggungJawab', label: 'Tanggung jawab' },
  { key: 'kejujuran', label: 'Kejujuran' },
  { key: 'kerjaSama', label: 'Kerja sama' },
  { key: 'kepedulian', label: 'Kepedulian terhadap teman' },
  { key: 'kemandirian', label: 'Kemandirian' },
  { key: 'kesopanan', label: 'Kesopanan' },
] as const;

export type AspekKey = (typeof ASPEK)[number]['key'];

export const BULAN = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export type RaportData = {
  id?: string;
  namaFile: string;
  namaSiswa: string;
  kelasSiswa: string;
  namaWaliAsuh: string;
  bulan: number;
  tahun: number;
  halamanAwal: number;
  kebiasaanBaik: string;
  catatanWaliAsuh: string;
} & Record<AspekKey, string>;

export const buatNamaFile = (siswa: string, bulan: number, tahun: number) =>
  `Raport Karakter - ${siswa} - ${BULAN[bulan - 1] ?? ''} ${tahun}`;

const esc = (s: unknown) =>
  String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

// Ukuran dan posisi diambil langsung dari PDF contoh (satuan pt, kertas 595.32 × 419.52 pt).
const COLS = [72, 198, 292, 371, 446, 549];

function row(label: string, value: string, top: number, h: number) {
  const cells = [label, ...NILAI.map(n => `${value === n ? '&#9632;' : '&#9633;'} ${n}`)];
  return cells.map((c, i) =>
    `<div class="cell" style="left:${COLS[i]}pt;top:${top}pt;width:${COLS[i + 1] - COLS[i]}pt;height:${h}pt">${i === 0 ? esc(c) : c}</div>`,
  ).join('');
}

function lines(text: string, top: number, count: number) {
  return `<div class="lines" style="top:${top}pt;height:${count * 13.7}pt">${esc(text).replace(/\n/g, '<br/>')}</div>`;
}

const header = (n: number) => `<img src="${LOGO_KEMENSOS}" style="position:absolute;left:29.16pt;top:27.84pt;width:33.24pt;height:36.84pt"/>
<img src="${LOGO_SR}" style="position:absolute;left:70.08pt;top:28.2pt;width:41.04pt;height:36.96pt"/>
<div class="pn">${n}</div>`;

/** Dokumen raport, sama dengan PDF contoh: kertas A5 landscape, 2 halaman, Arial. */
export function raportHtml(r: RaportData) {
  const start = Number.isFinite(r.halamanAwal) ? r.halamanAwal : 16;
  const rows1 = ASPEK.slice(0, 6).map((a, i) => row(a.label, r[a.key], 150.2 + i * 32.6, 32.6)).join('');
  return `<!doctype html><html><head><meta charset="utf-8"/><style>
@page { size: 595.32pt 419.52pt; margin: 0; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body { font-family: Arial, Helvetica, 'Liberation Sans', sans-serif; color: #000; font-size: 9pt; }
.page { position: relative; width: 595.32pt; height: 419.52pt; overflow: hidden; page-break-after: always; background: #fff; }
.page:last-child { page-break-after: auto; }
.pn { position: absolute; left: 548pt; top: 34pt; font-size: 11pt; }
.b { position: absolute; left: 72pt; font-weight: 700; font-size: 10pt; line-height: 12pt; }
.cell { position: absolute; border: 0.96pt solid #000; margin: -0.48pt 0 0 -0.48pt; padding: 7pt 6pt; font-size: 9pt; line-height: 11pt; }
.hd { text-align: center; padding-top: 4pt; }
.lbl { position: absolute; left: 72pt; font-size: 10pt; }
.lines { position: absolute; left: 72pt; width: 452pt; font-size: 9pt; line-height: 13.7pt; overflow: hidden;
  background-image: radial-gradient(circle at 1.4pt 12.6pt, #000 0.42pt, transparent 0.55pt); background-size: 2.8pt 13.7pt; }
</style></head><body>
<div class="page">${header(start)}
<div class="b" style="top:75pt">B. Perkembangan Karakter</div>
<div class="b" style="top:101pt;width:486pt">(Wajib diisi oleh wali asuh sebelum peserta didik pulang sebagai bahan informasi bagi orang tua/wali untuk melakukan pemantauan dan pembimbingan selama masa liburan di rumah)</div>
<div class="cell hd" style="left:72pt;top:129.8pt;width:126pt;height:20.4pt">Aspek</div>
<div class="cell hd" style="left:198pt;top:129.8pt;width:351pt;height:20.4pt">Keterangan (pilih salah satu dengan jawaban yang sesuai)</div>
${rows1}
</div>
<div class="page">${header(start + 1)}
${row('Kesopanan', r.kesopanan, 72.7, 33.5)}
<div class="lbl" style="top:124pt">Perkembangan karakter dan kebiasaan baik di Sekolah Rakyat yang harus terus dilakukan di rumah</div>
${lines(r.kebiasaanBaik, 139, 9)}
<div class="lbl" style="top:285pt">Catatan Wali Asuh</div>
${lines(r.catatanWaliAsuh, 312, 3)}
</div>
</body></html>`;
}
