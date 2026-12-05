import { useEffect, useState } from 'react';
import { nurseService } from '../services/nurseService.js';
import { shiftService } from '../services/shiftService.js';
import { istanbulDate } from '../utils/shiftCalendar.js';

export function useDashboardData() {
  const [today, setToday] = useState(istanbulDate);
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const updateDate = () => setToday(istanbulDate());
    const timer = window.setInterval(updateDate, 30_000);
    document.addEventListener('visibilitychange', updateDate);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', updateDate);
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;

    function publish(source, value) {
      if (signal.aborted) return;
      setResult((current) => {
        const previous = current?.revision === revision && current.today === today ? current : {};
        return { ...previous, revision, today, [source]: value };
      });
    }

    function collect(source, request) {
      void request.then((data) => {
        if (!Array.isArray(data)) throw new Error('API yanıtı beklenen biçimde değil.');
        publish(source, { data });
      }).catch((error) => publish(source, { error }));
    }

    collect('nurses', nurseService.list('all', signal));
    collect('shifts', shiftService.list(signal));
    return () => controller.abort();
  }, [revision, today]);

  const current = result?.revision === revision && result.today === today ? result : null;
  return { today, nurses: current?.nurses, shifts: current?.shifts, refresh: () => setRevision((value) => value + 1) };
}
