import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { Skeleton } from '@project/components/ui/skeleton';
import { RaportForm } from '../../components/RaportForm';
import { raportQuery, siswaQuery, waliQuery } from '../../lib/queries';

export const Route = createFileRoute('/_app/edit/$id')({
  head: () => ({ meta: [{ title: 'Edit Raport' }] }),
  loader: async ({ context, params }) => {
    const [r] = await Promise.all([
      context.queryClient.query(raportQuery(params.id)),
      context.queryClient.query(siswaQuery),
      context.queryClient.query(waliQuery),
    ]);
    if (!r) throw notFound();
  },
  pendingComponent: () => <Skeleton className="h-[600px] w-full" />,
  notFoundComponent: () => <p>Raport tidak ditemukan.</p>,
  component: Edit,
});

function Edit() {
  const { id } = Route.useParams();
  const { data } = useSuspenseQuery(raportQuery(id));
  if (!data) return null;
  return (
    <div className="space-y-4">
      <Link to="/riwayat" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Kembali ke Riwayat
      </Link>
      <h1 className="text-2xl font-bold">Edit: {data.namaFile}</h1>
      <RaportForm key={id} initial={data} />
    </div>
  );
}
