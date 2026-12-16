import { ASPEK, type AspekKey } from './raport-html';

type Level = 'Sangat Baik' | 'Baik' | 'Cukup' | 'Perlu Bimbingan';
const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];

// Bank kebiasaan baik: per aspek, kalimat untuk yang sudah baik (pertahankan) dan yang perlu ditingkatkan (latih).
const BANK: Record<AspekKey, { kuat: string[]; latih: string[] }> = {
  disiplin: {
    kuat: ['bangun pagi dan menjalankan jadwal harian dengan tertib', 'tepat waktu dalam beribadah, belajar, dan beristirahat', 'menaati aturan dan kesepakatan bersama dengan kesadaran sendiri', 'merapikan tempat tidur dan barang pribadi setiap hari'],
    latih: ['membiasakan bangun pagi dan mengikuti jadwal harian yang dibuat bersama keluarga', 'melatih ketepatan waktu dalam beribadah, belajar, dan tidur', 'membatasi penggunaan gawai sesuai waktu yang disepakati'],
  },
  tanggungJawab: {
    kuat: ['menyelesaikan tugas yang diberikan hingga tuntas', 'menjaga dan merawat barang milik sendiri maupun milik bersama', 'melaksanakan piket dan kewajiban tanpa harus diingatkan'],
    latih: ['diberi tugas rumah sederhana secara rutin agar terbiasa menuntaskan kewajiban', 'belajar mengakui kesalahan dan memperbaikinya', 'menyelesaikan pekerjaan rumah sekolah sebelum bermain'],
  },
  kejujuran: {
    kuat: ['berkata jujur dalam setiap situasi', 'berani mengakui kesalahan dan meminta maaf', 'mengerjakan tugas dengan kemampuan sendiri'],
    latih: ['dibiasakan bercerita terbuka kepada orang tua tentang kegiatannya', 'diberi apresiasi setiap kali berkata jujur agar semakin berani terbuka', 'belajar menepati janji yang telah diucapkan'],
  },
  kerjaSama: {
    kuat: ['bergotong royong dan membantu pekerjaan bersama', 'mau mendengarkan pendapat orang lain saat berdiskusi', 'aktif berperan dalam kegiatan kelompok'],
    latih: ['dilibatkan dalam kegiatan bersama keluarga seperti bersih-bersih rumah', 'belajar berbagi peran dan menghargai pendapat anggota keluarga', 'diajak mengikuti kegiatan kemasyarakatan di lingkungan rumah'],
  },
  kepedulian: {
    kuat: ['peka dan sigap membantu teman yang membutuhkan', 'berbagi dan menunjukkan empati kepada sesama', 'peduli terhadap kebersihan dan kenyamanan lingkungan'],
    latih: ['diajak memperhatikan kebutuhan anggota keluarga dan tetangga', 'dibiasakan berbagi dan menolong orang lain dengan tulus', 'dilatih menanyakan kabar dan menghibur saudara yang sedang kesulitan'],
  },
  kemandirian: {
    kuat: ['mengurus kebutuhan diri sendiri tanpa bergantung pada orang lain', 'mengatur waktu belajar dan istirahat secara mandiri', 'mencuci pakaian dan merapikan perlengkapan sendiri'],
    latih: ['diberi kepercayaan mengurus keperluan pribadinya sendiri', 'dilatih membuat jadwal harian dan menjalankannya tanpa diingatkan', 'dibiasakan menyiapkan perlengkapan sekolah dan pakaiannya sendiri'],
  },
  kesopanan: {
    kuat: ['bertutur kata santun dan menghormati orang yang lebih tua', 'mengucapkan salam, terima kasih, dan maaf dalam keseharian', 'bersikap ramah dan menghargai orang lain'],
    latih: ['dibiasakan mengucapkan salam, tolong, terima kasih, dan maaf', 'diberi contoh bertutur kata santun kepada orang tua dan tetangga', 'diingatkan dengan lembut untuk menjaga sikap saat berbicara'],
  },
};

const PEMBUKA = ['Selama di Sekolah Rakyat, ananda telah terbiasa', 'Di asrama, ananda sudah menunjukkan kebiasaan', 'Ananda selama ini telah mampu'];
const LANJUT = ['Kebiasaan baik ini perlu terus dijaga di rumah, antara lain', 'Orang tua/wali diharapkan membantu menjaga kebiasaan tersebut, seperti', 'Di rumah, kebiasaan ini dapat terus dipupuk dengan'];
const LATIH = ['Selain itu, ananda masih perlu pendampingan agar', 'Beberapa hal yang perlu terus dilatih di rumah:', 'Mohon bimbingan orang tua/wali agar ananda'];
const PENUTUP = ['Dukungan dan keteladanan keluarga sangat berarti bagi perkembangan karakter ananda.', 'Semoga kebiasaan baik ini menjadi bekal ananda menjadi pribadi yang berakhlak mulia.', 'Pendampingan yang hangat dan konsisten akan membuat ananda semakin berkembang.'];

const join = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')}, dan ${xs[xs.length - 1]}`);

function split(nilai: Record<AspekKey, string>) {
  const kuat = ASPEK.filter(a => nilai[a.key] === 'Sangat Baik' || nilai[a.key] === 'Baik');
  const latih = ASPEK.filter(a => nilai[a.key] === 'Cukup' || nilai[a.key] === 'Perlu Bimbingan');
  return { kuat, latih };
}

export function generateKebiasaan(nilai: Record<AspekKey, string>, kataKunci: string) {
  const { kuat, latih } = split(nilai);
  const parts: string[] = [];
  if (kuat.length) {
    const ks = kuat.slice(0, 4).map(a => pick(BANK[a.key].kuat));
    parts.push(`${pick(PEMBUKA)} ${join(ks)}.`);
    parts.push(`${pick(LANJUT)} ${kuat.slice(0, 3).map(a => pick(BANK[a.key].latih).replace(/^dibiasakan |^diberi /, 'membiasakan ')).join('; ')}.`);
  }
  if (latih.length) parts.push(`${pick(LATIH)} ${join(latih.slice(0, 3).map(a => pick(BANK[a.key].latih)))}.`);
  const kk = kataKunci.split(',').map(s => s.trim()).filter(Boolean);
  if (kk.length) parts.push(`Ananda juga perlu terus membiasakan ${join(kk.map(k => k.toLowerCase()))} di rumah.`);
  parts.push(pick(PENUTUP));
  return parts.join(' ').slice(0, 900);
}

const CAT_KUAT = ['menunjukkan perkembangan yang sangat menggembirakan', 'tumbuh menjadi pribadi yang dapat dibanggakan', 'menunjukkan sikap positif yang konsisten', 'menjadi teladan yang baik bagi teman-temannya'];
const CAT_LATIH = ['masih memerlukan bimbingan dan pendampingan dalam', 'perlu terus didampingi agar lebih baik dalam', 'diharapkan dapat lebih ditingkatkan pada aspek'];
const CAT_PENUTUP = ['Terima kasih atas kerja sama Bapak/Ibu.', 'Mari bersama mendampingi ananda selama liburan.', 'Semoga ananda selalu sehat dan semangat.', 'Kami yakin ananda mampu terus berkembang.'];

export function generateCatatan(nilai: Record<AspekKey, string>, nama: string, kataKunci: string) {
  const { kuat, latih } = split(nilai);
  const panggil = nama ? nama.split(' ')[0].charAt(0) + nama.split(' ')[0].slice(1).toLowerCase() : 'Ananda';
  const s: string[] = [];
  if (kuat.length) s.push(`Ananda ${panggil} ${pick(CAT_KUAT)}, terutama dalam ${join(kuat.slice(0, 3).map(a => a.label.toLowerCase()))}.`);
  if (latih.length) s.push(`Ananda ${pick(CAT_LATIH)} ${join(latih.slice(0, 3).map(a => a.label.toLowerCase()))}.`);
  if (kataKunci.trim()) s.push(`Catatan khusus: ${kataKunci.trim()}.`);
  s.push(pick(CAT_PENUTUP));
  return s.join(' ').slice(0, 300);
}
