import { useState } from 'react';
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { Download, Eye, Loader2, Pencil, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@project/components/ui/button';
import { Card } from '@project/components/ui/card';
import { Input } from '@project/components/ui/input';
import { Skeleton } from '@project/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@project/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@project/components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@project/components/ui/alert-dialog';
import { SearchCombobox } from '../../components/SearchCombobox';
import { raportListQuery, waliQuery } from '../../lib/queries';
import { deleteRaport, pdfRaport } from '../../lib/raport.functions';
import { BULAN, raportHtml, type RaportData } from '../../lib/raport-html';

const search = z.object({ wali: z.string().optional(), bulan: z.number().optional(), tahun: z.number().optional() });
type R = RaportData & { id: string };

export const Route = createFileRoute('/_app/riwayat')({
  validateSearch: search,
  head: () => ({ meta: [{ title: 'Riwayat File Raport' }] }),
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) => Promise.all([context.queryClient.query(raportListQuery(deps)), context.queryClient.query(waliQuery)]),
  pendingComponent: () => <Skeleton className="h-96 w-full" />,
  component: Riwayat,
});

function Riwayat() {
  const f = Route.useSearch();
  const navigate = useNavigate({ from: '/riwayat' });
  const { data: rows } = useSuspenseQuery(raportListQuery(f));
  const { data: wali } = useSuspenseQuery(waliQuery);
  const [q, setQ] = useState('');
  const [preview, setPreview] = useState<R | null>(null);
  const [hapus, setHapus] = useState<R | null>(null);
  const setF = (p: Partial<typeof f>) => navigate({ search: prev => ({ ...prev, ...p }) });
  const years = Array.from({ length: 6 }, (_, i) => new Date().getFullYear() - 3 + i);
  const shown = rows.filter(r => r.namaFile.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Riwayat File Raport</h1>
        <p className="text-sm text-muted-foreground">{rows.length} file raport</p>
      </div>
      <Card className="grid gap-3 rounded-2xl p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
        <SearchCombobox items={wali.map(w => ({ id: w.id, label: w.nama }))} value={f.wali ?? ''}
          allowClear onChange={i => setF({ wali: i?.label })} placeholder="Semua wali asuh" searchPlaceholder="Cari wali asuh" />
        <Select value={f.bulan ? String(f.bulan) : 'all'} onValueChange={x => setF({ bulan: x === 'all' ? undefined : Number(x) })}>
          <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="all">Semua bulan</SelectItem>{BULAN.map((b, i) => <SelectItem key={b} value={String(i + 1)}>{b}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={f.tahun ? String(f.tahun) : 'all'} onValueChange={x => setF({ tahun: x === 'all' ? undefined : Number(x) })}>
          <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="all">Semua tahun</SelectItem>{years.map(y => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}</SelectContent>
        </Select>
        <div className="relative">
          <Search className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
          <Input className="h-11 pl-9" placeholder="Cari nama siswa…" value={q} onChange={e => setQ(e.target.value)} />
        </div>
        {(f.wali || f.bulan || f.tahun) && (
          <Button variant="ghost" size="sm" className="justify-self-start" onClick={() => navigate({ search: {} })}>Reset filter</Button>
        )}
      </Card>
      <Card className="overflow-x-auto rounded-2xl shadow-sm">
        <Table>
          <TableHeader><TableRow>
            <TableHead className="w-12">No</TableHead><TableHead>Nama File</TableHead><TableHead>Wali Asuh</TableHead>
            <TableHead>Bulan</TableHead><TableHead>Tahun</TableHead><TableHead className="text-right">Tindakan</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {shown.length === 0 && <TableRow><TableCell colSpan={6} className="py-10 text-center text-muted-foreground">Belum ada file raport.</TableCell></TableRow>}
            {shown.map((r, i) => (
              <TableRow key={r.id}>
                <TableCell>{i + 1}</TableCell>
                <TableCell className="min-w-56 font-medium">{r.namaFile}</TableCell>
                <TableCell className="min-w-40">{r.namaWaliAsuh}</TableCell>
                <TableCell>{BULAN[r.bulan - 1]}</TableCell>
                <TableCell>{r.tahun}</TableCell>
                <TableCell><Actions r={r} onPreview={() => setPreview(r)} onDelete={() => setHapus(r)} /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
      <Dialog open={!!preview} onOpenChange={o => !o && setPreview(null)}>
        <DialogContent className="max-h-[95vh] w-[95vw] max-w-4xl overflow-auto p-3 sm:p-6">
          <DialogHeader><DialogTitle className="pr-6">{preview?.namaFile}</DialogTitle></DialogHeader>
          {preview && <iframe title="Preview" srcDoc={raportHtml(preview)} className="h-[70vh] w-full min-w-[300px] rounded border bg-muted" />}
        </DialogContent>
      </Dialog>
      <DeleteDialog r={hapus} onClose={() => setHapus(null)} />
    </div>
  );
}

function Actions({ r, onPreview, onDelete }: { r: R; onPreview: () => void; onDelete: () => void }) {
  const pdf = useMutation({
    mutationFn: () => pdfRaport({ data: { id: r.id } }),
    onSuccess: async ({ url, filename }) => {
      const blob = await (await fetch(url)).blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = filename; a.click();
      URL.revokeObjectURL(a.href);
    },
    onError: e => toast.error(e.message),
  });
  return (
    <div className="flex justify-end gap-1">
      <Button size="icon" variant="ghost" title="Preview" onClick={onPreview}><Eye className="h-4 w-4" /></Button>
      <Button size="icon" variant="ghost" title="Edit" asChild><Link to="/edit/$id" params={{ id: r.id }}><Pencil className="h-4 w-4" /></Link></Button>
      <Button size="icon" variant="ghost" title="Download PDF" disabled={pdf.isPending} onClick={() => pdf.mutate()}>
        {pdf.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
      </Button>
      <Button size="icon" variant="ghost" title="Hapus" className="text-destructive" onClick={onDelete}><Trash2 className="h-4 w-4" /></Button>
    </div>
  );
}

function DeleteDialog({ r, onClose }: { r: R | null; onClose: () => void }) {
  const qc = useQueryClient();
  const del = useMutation({
    mutationFn: (id: string) => deleteRaport({ data: { id } }),
    onSuccess: async () => { await qc.invalidateQueries({ queryKey: ['raportKarakter'] }); toast.success('Raport dihapus'); onClose(); },
    onError: e => toast.error(e.message),
  });
  return (
    <AlertDialog open={!!r} onOpenChange={o => !o && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Hapus raport?</AlertDialogTitle>
          <AlertDialogDescription>"{r?.namaFile}" akan dihapus permanen.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Batal</AlertDialogCancel>
          <AlertDialogAction disabled={del.isPending} onClick={e => { e.preventDefault(); if (r) del.mutate(r.id); }}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Hapus</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
