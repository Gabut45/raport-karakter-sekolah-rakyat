import { createRoute } from '@tanstack/react-router';
import { Skeleton } from '@project/components/ui/skeleton';
import { RaportForm } from '../components/RaportForm';
import { siswaQuery, waliQuery } from '../lib/queries';
import { rootRoute } from './root';

export const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  loader: ({ context }) => Promise.all([context.queryClient.ensureQueryData(siswaQuery), context.queryClient.ensureQueryData(waliQuery)]),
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
