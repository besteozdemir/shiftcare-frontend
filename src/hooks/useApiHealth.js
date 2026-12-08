import { useEffect, useState } from 'react';
import { apiClient } from '../services/apiClient.js';
import { isDemoMode } from '../services/dataMode.js';

const loading = { state: 'loading', message: 'API bağlantısı kontrol ediliyor.' };
const demo = { state: 'demo', message: 'Demo verileri bu tarayıcıda saklanır.' };

export function useApiHealth() {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(isDemoMode ? demo : loading);

  useEffect(() => {
    if (isDemoMode) return;
    const controller = new AbortController();
    void apiClient('/health', { signal: controller.signal }).then(({ data }) => {
      if (controller.signal.aborted) return;
      if (data?.status === 'ok' && data.database === 'up') {
        setResult({ state: 'ready', message: 'API ve veri tabanı erişilebilir.' });
      } else {
        setResult({ state: 'error', message: 'API sağlık yanıtı doğrulanamadı.' });
      }
    }).catch((error) => {
      if (!controller.signal.aborted) setResult({ state: 'error', message: error.message });
    });
    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setResult(loading);
    setAttempt((previous) => previous + 1);
  }

  return { ...result, retry };
}
