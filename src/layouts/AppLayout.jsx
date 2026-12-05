import { useState } from 'react';
import { Activity, CalendarDays, LayoutDashboard, Menu, UsersRound, X } from 'lucide-react';
import { Link, NavLink, Outlet, useMatch } from 'react-router';

const navigation = [
  { to: '/overview', label: 'Genel Bakış', icon: LayoutDashboard },
  { to: '/nurses', label: 'Personel', icon: UsersRound },
  { to: '/shifts', label: 'Vardiya', icon: CalendarDays },
];

export default function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const nursesPage = useMatch('/nurses');
  const shiftsPage = useMatch('/shifts');
  const dashboardPage = useMatch('/overview');

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[16rem_minmax(0,1fr)]">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-10 focus:rounded-md focus:bg-surface focus:p-3">
        Ana içeriğe geç
      </a>
      <aside className="bg-sidebar px-5 py-4 text-white md:sticky md:top-0 md:h-dvh md:px-6 md:py-8">
        <div className="flex items-center justify-between gap-4">
          <Link to="/" onClick={() => setMenuOpen(false)} className="flex min-h-11 items-center gap-3 rounded-md text-lg font-semibold focus-visible:outline-white">
            <span className="rounded-lg bg-white/15 p-2"><Activity size={20} aria-hidden="true" /></span>
            ShiftCare
          </Link>
          <button type="button" aria-controls="main-navigation" aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Menüyü kapat' : 'Menüyü aç'} onClick={() => setMenuOpen(!menuOpen)}
            className="grid size-11 place-items-center rounded-md hover:bg-white/10 focus-visible:outline-white md:hidden">
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
        <nav id="main-navigation" aria-label="Ana menü" className={`${menuOpen ? 'block' : 'hidden'} mt-5 md:mt-10 md:block`}>
          <ul className="space-y-1">
            {navigation.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <NavLink end to={to} onClick={() => setMenuOpen(false)}
                  className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium focus-visible:outline-white ${isActive ? 'bg-primary text-white ring-1 ring-inset ring-white/30' : 'text-teal-50 hover:bg-white/10'}`}>
                  <Icon size={18} aria-hidden="true" />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      <div className="flex min-w-0 flex-col">
        <header className="border-b border-line bg-surface px-5 py-4 text-sm font-semibold sm:px-8 lg:px-12">Yönetim paneli</header>
        <main id="main-content" tabIndex={-1} className={`mx-auto w-full min-w-0 flex-1 px-5 py-8 sm:px-8 lg:py-12 ${nursesPage || shiftsPage || dashboardPage ? 'max-w-[100rem] lg:px-8' : 'max-w-6xl lg:px-12'}`}>
          <Outlet />
        </main>
        <footer className="border-t border-line px-5 py-4 text-sm text-muted sm:px-8 lg:px-12">
          Eğitim demosu · Örnek veriler · Onaylı çalışma çizelgesi değildir
        </footer>
      </div>
    </div>
  );
}
