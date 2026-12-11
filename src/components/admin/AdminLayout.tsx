import React, { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Map,
  Car,
  CalendarCheck,
  MessageSquareQuote,
  Images,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Button } from '../ui';

const NAV_ITEMS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/packages', label: 'Paket Wisata', title: 'Kelola Paket', icon: Map, end: false },
  { to: '/admin/shuttle', label: 'Antar Jemput', title: 'Kelola Antar Jemput', icon: Car, end: false },
  { to: '/admin/bookings', label: 'Pemesanan', icon: CalendarCheck, end: false },
  { to: '/admin/testimonials', label: 'Testimoni', icon: MessageSquareQuote, end: false },
  { to: '/admin/gallery', label: 'Galeri Perjalanan', icon: Images, end: false },
  { to: '/admin/settings', label: 'Pengaturan Situs', icon: Settings, end: false },
];

export const AdminLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const currentPage = NAV_ITEMS.find((item) =>
    item.end ? location.pathname === item.to : location.pathname.startsWith(item.to),
  );

  const handleLogout = async () => {
    setLoggingOut(true);
    await supabase.auth.signOut();
    navigate('/admin/login', { replace: true });
  };

  const navContent = (
    <div className="flex h-full flex-col">
      <div className="border-b border-border px-6 py-6">
        <Link to="/admin" className="font-heading text-h4 text-primary">
          Hadi Tour 
        </Link>
        <p className="mt-1 text-body-s text-muted-foreground">Admin Dashboard</p>
      </div>

      <nav aria-label="Navigasi admin" className="flex-1 space-y-1 overflow-y-auto px-4 py-6">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex min-h-11 items-center gap-3 rounded-md px-3 text-label transition-colors duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                  isActive
                    ? 'bg-primary-subtle text-primary'
                    : 'text-muted-foreground hover:bg-subtle hover:text-foreground'
                }`
              }
            >
              <Icon aria-hidden="true" className="w-5 h-5 shrink-0" strokeWidth={1.75} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-border p-4">
        <Button
          type="button"
          variant="ghost"
          className="w-full justify-start"
          onClick={handleLogout}
          disabled={loggingOut}
          isLoading={loggingOut}
        >
          {!loggingOut && <LogOut aria-hidden="true" className="w-4 h-4 shrink-0" strokeWidth={1.75} />}
          {loggingOut ? 'Keluar...' : 'Keluar'}
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-dvh bg-background text-foreground">
      <aside className="sticky top-0 hidden h-dvh w-[264px] shrink-0 border-r border-border bg-surface lg:block">
        {navContent}
      </aside>

      {sidebarOpen && (
        <button
          type="button"
          aria-label="Tutup menu navigasi"
          className="fixed inset-0 z-40 cursor-default bg-scrim lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        id="admin-mobile-navigation"
        aria-label="Navigasi admin"
        className={`fixed inset-y-0 left-0 z-50 w-72 border-r border-border bg-surface transition-transform duration-200 ease-out lg:hidden ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setSidebarOpen(false)}
          className="absolute right-3 top-3 z-10 size-11 p-0"
          aria-label="Tutup menu"
        >
          <X aria-hidden="true" className="size-5" />
        </Button>
        {navContent}
      </aside>

      <div className="flex min-h-dvh min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[72px] items-center gap-3 border-b border-border bg-background px-4 md:px-8">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setSidebarOpen(true)}
            className="size-11 p-0 lg:hidden"
            aria-label="Buka menu navigasi"
            aria-expanded={sidebarOpen}
            aria-controls="admin-mobile-navigation"
          >
            <Menu aria-hidden="true" className="size-5" />
          </Button>
          <h1 className="min-w-0 flex-1 truncate font-heading text-h4 text-foreground">
            {(currentPage && 'title' in currentPage ? currentPage.title : currentPage?.label) ?? 'Admin'}
          </h1>
          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden min-h-11 items-center gap-2 rounded-md px-4 text-label text-primary transition-colors hover:bg-primary-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:inline-flex"
          >
            <ExternalLink aria-hidden="true" className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            Lihat Situs
          </Link>
        </header>

        <main className="mx-auto w-full max-w-[1136px] flex-1 p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
