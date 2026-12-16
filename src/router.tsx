import { createRouter } from '@tanstack/react-router';
import { QueryClient } from '@tanstack/react-query';
import { rootRoute } from './routes/root';
import { indexRoute } from './routes/index';
import { riwayatRoute } from './routes/riwayat';
import { editRoute } from './routes/edit';

export const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 30_000 } } });
const routeTree = rootRoute.addChildren([indexRoute, riwayatRoute, editRoute]);
export const router = createRouter({ routeTree, context: { queryClient }, defaultPreload: 'intent', defaultPreloadStaleTime: 0 });

declare module '@tanstack/react-router' {
  interface Register { router: typeof router }
}
