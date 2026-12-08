import { useEffect, useState } from 'react';
import { nurseService } from '../services/nurseService.js';

export function useNurses(status) {
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const allRequest = nurseService.list('all', controller.signal);
    const listRequest = status === 'all' ? allRequest : nurseService.list(status, controller.signal);

    void Promise.all([allRequest, listRequest]).then(([all, list]) => {
      if (!controller.signal.aborted) setResult({ revision, status, all, list });
    }).catch((error) => {
      if (!controller.signal.aborted) {
        setResult((previous) => ({ ...previous, revision, status, list: null, error }));
      }
    });

    return () => controller.abort();
  }, [revision, status]);

  const current = result?.revision === revision && result?.status === status;
  return {
    all: result?.all ?? null,
    list: current ? result.list : null,
    error: current ? result.error : null,
    loading: !current,
    refresh: () => setRevision((previous) => previous + 1),
  };
}
