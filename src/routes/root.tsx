import { createRootRouteWithContext, Link, Outlet } from '@tanstack/react-router';
import type { QueryClient } from '@tanstack/react-query';
import { FileText, History } from 'lucide-react';
import { Toaster } from '@project/components/ui/sonner';
import { LOGO_SR } from '../lib/logos';
import { supabaseReady } from '../lib/supabase';

export const rootRoute = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  component: Layout,
  errorComponent: ({ error }) => <p className="rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">Terjadi kesalahan: {(error as Error).message}</p>,
});

function Layout() {
  const nav = 'flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground';
  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 via-background to-secondary/10">
      <header className="sticky top-0 z-20 border-b bg-card/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <div className="flex items-center gap-3">
            <img src={LOGO_SR} alt="Sekolah Rakyat" className="h-9 w-auto" />
            <div className="leading-tight">
              <p className="font-semibold">Raport Karakter</p>
              <p className="text-xs text-muted-foreground">Sekolah Rakyat</p>
            </div>
          </div>
          <nav className="flex flex-wrap items-center gap-1">
            <Link to="/" className={nav} activeOptions={{ exact: true }} activeProps={{ className: 'bg-primary/10 !text-primary' }}>
              <FileText className="h-4 w-4" /> Isi Raport
            </Link>
            <Link to="/riwayat" className={nav} activeProps={{ className: 'bg-primary/10 !text-primary' }}>
              <History className="h-4 w-4" /> Riwayat File
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-3 py-5 sm:px-4 sm:py-8">
        {supabaseReady ? <Outlet /> : (
          <p className="rounded-lg border p-4 text-sm">Supabase belum diatur. Isi variabel <b>VITE_SUPABASE_URL</b> dan <b>VITE_SUPABASE_ANON_KEY</b> di pengaturan Cloudflare Pages, lalu deploy ulang.</p>
        )}
      </main>
      <Toaster />
    </div>
  );
}
