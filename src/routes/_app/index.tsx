import { createFileRoute } from '@tanstack/react-router';
import { Skeleton } from '@project/components/ui/skeleton';
import { RaportForm } from '../../components/RaportForm';
import { siswaQuery, waliQuery } from '../../lib/queries';

export const Route = createFileRoute('/_app/')({
  head: () => ({ meta: [{ title: 'Isi Raport Karakter' }] }),
  loader: ({ context }) => Promise.all([context.queryClient.query(siswaQuery), context.queryClient.query(waliQuery)]),
  pendingComponent: () => <Skeleton className="h-[600px] w-full" />,
  component: () => (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Isi Raport Perkembangan Karakter</h1>
        <p className="text-sm text-muted-foreground">Diisi wali asuh sebelum peserta didik pulang, sebagai bahan pemantauan orang tua/wali di rumah.</p>
      </div>
      <RaportForm />
    </div>
  ),
});
