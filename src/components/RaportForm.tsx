import { useState } from 'react';
import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { Loader2, Save, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { Textarea } from '@project/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { cn } from '@project/components/lib/utils';
import { SearchCombobox } from './SearchCombobox';
import { siswaQuery, waliQuery } from '../lib/queries';
import { addSiswa, addWaliAsuh, saveRaport } from '../lib/raport.functions';
import { generateCatatan, generateKebiasaan } from '../lib/generator';
import { ASPEK, BULAN, NILAI, type AspekKey, type RaportData } from '../lib/raport-html';

type Values = Omit<RaportData, 'namaFile'>;

const empty = (): Values => {
  const now = new Date();
  return {
    namaSiswa: '', kelasSiswa: '', namaWaliAsuh: '', bulan: now.getMonth() + 1, tahun: now.getFullYear(), halamanAwal: 16,
    disiplin: '', tanggungJawab: '', kejujuran: '', kerjaSama: '', kepedulian: '', kemandirian: '', kesopanan: '',
    kebiasaanBaik: '', catatanWaliAsuh: '',
  };
};

const NILAI_STYLE: Record<string, string> = {
  'Sangat Baik': 'border-emerald-500 bg-emerald-500 text-white',
  Baik: 'border-sky-500 bg-sky-500 text-white',
  Cukup: 'border-amber-400 bg-amber-400 text-amber-950',
  'Perlu Bimbingan': 'border-rose-400 bg-rose-400 text-white',
};

function Section({ n, title, children, className }: { n: number; title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn('rounded-2xl border bg-card p-4 shadow-sm sm:p-6', className)}>
      <h2 className="mb-4 flex items-center gap-2 font-semibold">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-xs text-primary">{n}</span>{title}
      </h2>
      {children}
    </section>
  );
}

export function RaportForm({ initial }: { initial?: RaportData }) {
  const { data: siswa } = useSuspenseQuery(siswaQuery);
  const { data: wali } = useSuspenseQuery(waliQuery);
  const [v, setV] = useState<Values>(initial ?? empty());
  const [kunci, setKunci] = useState('');
  const [tried, setTried] = useState(false);
  const qc = useQueryClient();
  const navigate = useNavigate();
  const set = <K extends keyof Values>(k: K, val: Values[K]) => setV(p => ({ ...p, [k]: val }));
  const nilaiOk = ASPEK.every(a => v[a.key]);
  const missing = !v.namaSiswa || !v.namaWaliAsuh || !nilaiOk;

  const save = useMutation({
    mutationFn: () => saveRaport({ data: { ...v, id: initial?.id } }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['raportKarakter'] });
      toast.success(initial ? 'Raport diperbarui' : 'Raport tersimpan');
      if (initial) navigate({ to: '/riwayat' });
      else { setV({ ...empty(), namaWaliAsuh: v.namaWaliAsuh, bulan: v.bulan, tahun: v.tahun, halamanAwal: v.halamanAwal }); setKunci(''); setTried(false); }
    },
    onError: e => toast.error(e.message),
  });
  const submit = (e: React.FormEvent) => {
    e.preventDefault(); setTried(true);
    if (missing) return toast.error('Lengkapi nama siswa, wali asuh, dan semua aspek');
    save.mutate();
  };
  const gen = (which: 'k' | 'c' | 'both') => {
    if (!nilaiOk) return toast.error('Pilih nilai ketujuh aspek terlebih dahulu');
    setV(p => ({
      ...p,
      ...(which !== 'c' && { kebiasaanBaik: generateKebiasaan(p, kunci) }),
      ...(which !== 'k' && { catatanWaliAsuh: generateCatatan(p, p.namaSiswa, kunci) }),
    }));
  };
  const years = Array.from({ length: 6 }, (_, i) => new Date().getFullYear() - 3 + i);

  return (
    <form onSubmit={submit} className="space-y-4 sm:space-y-5">
      <Section n={1} title="Identitas">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Nama Siswa</Label>
            <SearchCombobox
              items={siswa.map(s => ({ id: s.id, label: s.nama, detail: s.kelas }))}
              value={v.namaSiswa} invalid={tried && !v.namaSiswa}
              onChange={i => setV(p => ({ ...p, namaSiswa: i?.label ?? '', kelasSiswa: i?.detail ?? '' }))}
              onAdd={async nama => {
                const s = await addSiswa({ data: { nama } });
                qc.setQueryData(siswaQuery.queryKey, old => [...(old ?? []), s].sort((a, b) => a.nama.localeCompare(b.nama)));
                setV(p => ({ ...p, namaSiswa: s.nama, kelasSiswa: '' }));
                toast.success(`Siswa "${nama}" ditambahkan`);
              }}
              placeholder="Cari nama siswa…" searchPlaceholder="Ketik kata kunci nama siswa"
            />
            {v.kelasSiswa && <p className="text-xs text-muted-foreground">Kelas {v.kelasSiswa}</p>}
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Nama Wali Asuh</Label>
            <SearchCombobox
              items={wali.map(w => ({ id: w.id, label: w.nama, detail: w.asrama }))}
              value={v.namaWaliAsuh} invalid={tried && !v.namaWaliAsuh}
              onChange={i => set('namaWaliAsuh', i?.label ?? '')}
              onAdd={async nama => {
                const w = await addWaliAsuh({ data: { nama } });
                qc.setQueryData(waliQuery.queryKey, old => [...(old ?? []), w].sort((a, b) => a.nama.localeCompare(b.nama)));
                set('namaWaliAsuh', w.nama);
                toast.success(`Wali asuh "${nama}" ditambahkan`);
              }}
              placeholder="Cari nama wali asuh…" searchPlaceholder="Ketik kata kunci nama wali asuh"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Bulan</Label>
            <Select value={String(v.bulan)} onValueChange={x => set('bulan', Number(x))}>
              <SelectTrigger className="h-11 bg-card"><SelectValue /></SelectTrigger>
              <SelectContent>{BULAN.map((b, i) => <SelectItem key={b} value={String(i + 1)}>{b}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Tahun</Label>
            <Select value={String(v.tahun)} onValueChange={x => set('tahun', Number(x))}>
              <SelectTrigger className="h-11 bg-card"><SelectValue /></SelectTrigger>
              <SelectContent>{years.map(y => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Nomor Halaman PDF</Label>
            <div className="flex items-center gap-2">
              <Input type="number" min={1} className="h-11" value={v.halamanAwal}
                onChange={e => set('halamanAwal', Math.max(1, Number(e.target.value) || 1))} />
              <span className="shrink-0 text-sm text-muted-foreground">sampai {v.halamanAwal + 1}</span>
            </div>
          </div>
        </div>
      </Section>

      <Section n={2} title="B. Perkembangan Karakter">
        <div className="divide-y">
          {ASPEK.map(a => (
            <AspekRow key={a.key} label={a.label} value={v[a.key]} invalid={tried && !v[a.key]} onChange={n => set(a.key as AspekKey, n)} />
          ))}
        </div>
      </Section>

      <Section n={3} title="Isian Otomatis">
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Kata kunci (opsional, pisahkan dengan koma)</Label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input className="h-11" placeholder="mis. rajin shalat, membaca buku, membantu orang tua" value={kunci} onChange={e => setKunci(e.target.value)} />
              <Button type="button" variant="secondary" className="h-11 shrink-0" onClick={() => gen('both')}>
                <Sparkles className="h-4 w-4" /> Generate Semua
              </Button>
            </div>
          </div>
          <GenField label="Perkembangan karakter dan kebiasaan baik di Sekolah Rakyat yang harus terus dilakukan di rumah"
            rows={6} value={v.kebiasaanBaik} onChange={x => set('kebiasaanBaik', x)} onGen={() => gen('k')} max={900} />
          <GenField label="Catatan Wali Asuh" rows={3} value={v.catatanWaliAsuh} onChange={x => set('catatanWaliAsuh', x)} onGen={() => gen('c')} max={300} />
        </div>
      </Section>

      <div className="sticky bottom-3 z-10 flex justify-end">
        <Button type="submit" size="lg" className="w-full shadow-lg sm:w-auto" disabled={save.isPending}>
          {save.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {initial ? 'Simpan Perubahan' : 'Simpan Raport'}
        </Button>
      </div>
    </form>
  );
}

function GenField({ label, rows, value, onChange, onGen, max }: { label: string; rows: number; value: string; onChange: (v: string) => void; onGen: () => void; max: number }) {
  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <Label className="min-w-0 flex-1 leading-snug">{label}</Label>
        <Button type="button" size="sm" variant="outline" onClick={onGen}><Sparkles className="h-3.5 w-3.5 text-primary" /> Generate</Button>
      </div>
      <Textarea rows={rows} maxLength={max} value={value} onChange={e => onChange(e.target.value)} />
      <p className="text-right text-xs text-muted-foreground">{value.length}/{max}</p>
    </div>
  );
}

function AspekRow({ label, value, onChange, invalid }: { label: string; value: string; onChange: (v: string) => void; invalid: boolean }) {
  return (
    <div className="flex flex-col gap-2 py-3 md:flex-row md:items-center">
      <p className={cn('text-sm font-medium md:w-52', invalid && 'text-destructive')}>{label}</p>
      <div className="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-4">
        {NILAI.map(n => (
          <button type="button" key={n} onClick={() => onChange(n)}
            className={cn('rounded-lg border px-2 py-2 text-xs font-medium transition-all sm:text-sm',
              value === n ? NILAI_STYLE[n] : 'bg-card hover:border-primary/40 hover:bg-primary/5')}>
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}
