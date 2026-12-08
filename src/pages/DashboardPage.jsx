import { Activity, ArrowRight, CalendarDays, CalendarPlus, Moon, RefreshCw, UserCheck, UserPlus, UsersRound } from 'lucide-react';
import { Link } from 'react-router';
import PageHeading from '../components/PageHeading.jsx';
import WeeklyShifts from '../components/dashboard/WeeklyShifts.jsx';
import { useApiHealth } from '../hooks/useApiHealth.js';
import { useDashboardData } from '../hooks/useDashboardData.js';
import { nurseCounts, shiftCounts, shiftKinds } from '../utils/dashboardStats.js';
import { monthNames } from '../utils/shiftCalendar.js';
import { shiftColors } from '../utils/shiftPresentation.js';

const panel = 'min-w-0 rounded-xl border border-slate-200 bg-surface p-4 shadow-sm sm:p-5';
const healthLabels = { loading: 'API kontrol ediliyor', error: 'API erişilemiyor', demo: 'Demo Modu' };

export default function DashboardPage() {
  const health = useApiHealth();
  const { today, nurses, shifts, refresh } = useDashboardData();
  const people = nurses?.data ? nurseCounts(nurses.data) : null;
  const assignments = shifts?.data ? shiftCounts(shifts.data, today) : null;
  const [year, month, day] = today.split('-').map(Number);
  const monthPath = `/shifts?month=${today.slice(0, 7)}`;
  const cards = [
    { label: 'Toplam personel', count: people?.total, source: nurses, icon: UsersRound, tone: 'bg-teal-50 text-primary' },
    { label: 'Aktif personel', count: people?.active, source: nurses, icon: UserCheck, tone: 'bg-green-50 text-success' },
    { label: 'Bugünkü atamalar', count: assignments?.today.total, source: shifts, icon: CalendarDays, tone: 'bg-sky-50 text-sky-800' },
    { label: 'Bugün başlayan 24 saatlik nöbet', count: assignments?.today.N, source: shifts, icon: Moon, tone: 'bg-violet-50 text-violet-800' },
  ];
  const actions = [
    { label: 'Personel ekle', to: '/nurses?action=create', icon: UserPlus },
    { label: 'Vardiya ata', to: `${monthPath}&action=create`, icon: CalendarPlus },
    { label: 'Aylık çizelgeyi aç', to: monthPath, icon: CalendarDays },
  ];

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-x-4">
        <PageHeading title="Genel Bakış" description="Personel ve vardiya atamalarının güncel görünümü." />
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <time dateTime={today} className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-line bg-surface px-3 text-sm font-medium">
            <CalendarDays size={16} aria-hidden="true" className="text-primary" /> {day} {monthNames[month - 1]} {year}
          </time>
          {health.state !== 'ready' && (
            <span role="status" title={health.message} className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold ${health.state === 'error' ? 'bg-red-50 text-danger' : 'bg-slate-100 text-muted'}`}>
              {health.state !== 'demo' && <Activity size={14} aria-hidden="true" />} {healthLabels[health.state]}
            </span>
          )}
          {health.state === 'error' && <button type="button" aria-label="API bağlantısını yeniden denetle" onClick={health.retry} className="grid size-11 place-items-center rounded-lg text-muted hover:bg-slate-100"><RefreshCw size={16} aria-hidden="true" /></button>}
        </div>
      </div>

      {(nurses?.error || shifts?.error) && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-danger">
          <div role="alert" className="space-y-1">
            {nurses?.error && <p>Personel verileri yüklenemedi. {nurses.error.message}</p>}
            {shifts?.error && <p>Vardiya verileri yüklenemedi. {shifts.error.message}</p>}
          </div>
          <button type="button" onClick={refresh} className="min-h-11 rounded-lg border border-red-200 bg-surface px-3 font-semibold hover:bg-red-100">Tekrar dene</button>
        </div>
      )}

      <dl aria-label="Genel bakış sayaçları" className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, count, source, icon: Icon, tone }) => (
          <div key={label} className={`${panel} flex items-start gap-3`}>
            <span className={`grid size-10 shrink-0 place-items-center rounded-lg ${tone}`}><Icon size={19} aria-hidden="true" /></span>
            <div className="min-w-0">
              <dt className="text-sm font-medium text-muted">{label}</dt>
              <dd className={`mt-1 tabular-nums ${count !== undefined ? 'text-2xl font-semibold' : 'text-sm text-muted'}`}>
                {count ?? (source?.error ? 'Yüklenemedi' : 'Yükleniyor…')}
              </dd>
            </div>
          </div>
        ))}
      </dl>
      {people?.total === 0 && <p role="status" className="mb-5 text-sm text-muted">Henüz personel kaydı bulunmuyor.</p>}

      <div className="mb-5 grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section aria-labelledby="weekly-shifts-title" className={panel}>
          <h2 id="weekly-shifts-title" className="text-lg font-semibold">Haftalık vardiya dağılımı</h2>
          {assignments ? <WeeklyShifts week={assignments.week} today={today} /> : (
            <p role={!shifts ? 'status' : undefined} className="mt-5 text-sm text-muted">{shifts?.error ? 'Haftalık dağılım görüntülenemiyor.' : 'Vardiyalar yükleniyor…'}</p>
          )}
        </section>
        <section aria-labelledby="today-shifts-title" className={panel}>
          <h2 id="today-shifts-title" className="text-lg font-semibold">Bugünkü vardiya dağılımı</h2>
          {assignments ? (
            <>
              <ul className="mt-3 divide-y divide-slate-200" aria-label="Vardiya renk açıklamaları">
                {shiftKinds.map(({ code, label }) => (
                  <li key={code} className="flex items-center gap-2 py-2.5 text-sm">
                    <span className={`grid size-7 shrink-0 place-items-center rounded-md border font-semibold ${shiftColors[code]}`}>{code}</span>
                    <span className="flex-1 text-muted">{label}</span>
                    <strong className="tabular-nums">{assignments.today[code]}</strong>
                  </li>
                ))}
              </ul>
              {assignments.today.total === 0 && <p className="mt-2 text-sm text-muted">Bugün vardiya ataması bulunmuyor.</p>}
            </>
          ) : <p className="mt-4 text-sm text-muted">{shifts?.error ? 'Günlük dağılım görüntülenemiyor.' : 'Vardiyalar yükleniyor…'}</p>}
        </section>
      </div>

      <section aria-labelledby="quick-actions-title" className={panel}>
        <h2 id="quick-actions-title" className="text-lg font-semibold">Hızlı işlemler</h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {actions.map(({ label, to, icon: Icon }) => (
            <Link key={label} to={to} className="flex min-h-12 min-w-0 items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm font-semibold text-sidebar hover:border-primary hover:bg-teal-50">
              <Icon size={18} aria-hidden="true" className="shrink-0 text-primary" /> <span className="flex-1">{label}</span><ArrowRight size={16} aria-hidden="true" className="shrink-0" />
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
