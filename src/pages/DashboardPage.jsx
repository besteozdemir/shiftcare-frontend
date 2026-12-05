import { Activity } from 'lucide-react';
import PageHeading from '../components/PageHeading.jsx';
import { useApiHealth } from '../hooks/useApiHealth.js';

export default function DashboardPage() {
  const { state, message, retry } = useApiHealth();

  return (
    <>
      <PageHeading title="Genel Bakış" description="ShiftCare API bağlantısının durumunu görüntüleyin." />
      <section className="rounded-xl border border-line bg-surface p-6" aria-labelledby="api-health-heading">
        <div className="flex flex-wrap items-start gap-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-teal-50 text-primary">
            <Activity size={22} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="api-health-heading" className="text-base font-semibold">API bağlantısı</h2>
            <p role="status" className={`mt-1 text-sm ${state === 'error' ? 'text-danger' : state === 'ready' ? 'text-success' : 'text-muted'}`}>
              {message}
            </p>
          </div>
          <button type="button" aria-disabled={state === 'loading'}
            onClick={() => { if (state !== 'loading') retry(); }}
            className="min-h-11 rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover aria-disabled:opacity-60">
            {state === 'error' ? 'Tekrar dene' : 'Yenile'}
          </button>
        </div>
      </section>
    </>
  );
}
