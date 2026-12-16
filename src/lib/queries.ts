import { queryOptions } from '@tanstack/react-query';
import { getRaport, listRaport, listSiswa, listWaliAsuh } from './raport.functions';

export const siswaQuery = queryOptions({ queryKey: ['siswa'], queryFn: () => listSiswa(), staleTime: 5 * 60_000 });
export const waliQuery = queryOptions({ queryKey: ['waliAsuh'], queryFn: () => listWaliAsuh(), staleTime: 5 * 60_000 });

export type RiwayatFilter = { wali?: string; bulan?: number; tahun?: number };
export const raportListQuery = (f: RiwayatFilter) =>
  queryOptions({ queryKey: ['raportKarakter', 'list', f], queryFn: () => listRaport({ data: f }) });
export const raportQuery = (id: string) =>
  queryOptions({ queryKey: ['raportKarakter', 'detail', id], queryFn: () => getRaport({ data: { id } }) });
