import { useEffect, useState } from 'react';
import { nurseService } from '../services/nurseService.js';
import { shiftService } from '../services/shiftService.js';

export function useShifts() {
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;
    void Promise.all([shiftService.list(signal), nurseService.list('all', signal), shiftService.listTypes(signal)])
      .then(([shifts, nurses, types]) => {
        if (!signal.aborted) setResult({ revision, data: { shifts, nurses, types } });
      }).catch((error) => {
        if (!signal.aborted) setResult((previous) => ({ revision, data: previous?.data, error }));
      });
    return () => controller.abort();
  }, [revision]);

  return {
    data: result?.data,
    error: result?.revision === revision ? result.error : undefined,
    loading: result?.revision !== revision,
    refresh: () => setRevision((current) => current + 1),
  };
}
