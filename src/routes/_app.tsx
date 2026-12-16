import { createFileRoute, Link, Outlet, redirect } from '@tanstack/react-router';
import { FileText, History, LogOut } from 'lucide-react';
import { loginHref } from 'zitejs/start';
import { logout } from 'zitejs/auth';
import { Button } from '@project/components/ui/button';
import { LOGO_SR } from '../lib/logos';

export const Route = createFileRoute('/_app')({
  ssr: 'data-only',
  beforeLoad: ({ context, location }) => {
    if (!context.user) throw redirect({ href: loginHref(location.href), reloadDocument: true });
    return { user: context.user };
  },
  component: Layout,
});

function Layout() {
  const { user } = Route.useRouteContext();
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
            <Button variant="ghost" size="sm" onClick={() => logout()} title={user.email}>
              <LogOut className="h-4 w-4" />
            </Button>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-3 py-5 sm:px-4 sm:py-8">
        <Outlet />
      </main>
    </div>
  );
}
