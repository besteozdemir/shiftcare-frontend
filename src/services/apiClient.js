import { normalizeApiBaseUrl } from '../utils/normalizeApiBaseUrl.js';

export class ApiError extends Error {
  constructor(message, { status, code, details } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function createApiClient(baseUrl, fetchRequest = globalThis.fetch) {
  const base = normalizeApiBaseUrl(baseUrl);

  return async function request(path, { method = 'GET', body, signal } = {}) {
    if (!base) {
      throw new ApiError('API adresi yapılandırılmadı. VITE_API_BASE_URL değerini kontrol edin.', {
        code: 'API_CONFIGURATION_ERROR',
      });
    }

    const headers = new Headers({ Accept: 'application/json' });
    if (body !== undefined) headers.set('Content-Type', 'application/json');
    const payload = body === undefined ? undefined : JSON.stringify(body);
    let response;
    try {
      response = await fetchRequest(`${base}${path}`, { method, headers, body: payload, signal });
    } catch (error) {
      if (signal?.aborted || error?.name === 'AbortError') throw error;
      throw new ApiError('API’ye ulaşılamadı. Bağlantıyı kontrol edip tekrar deneyin.', { code: 'NETWORK_ERROR' });
    }

    const { status } = response;
    const location = response.headers.get('Location');
    if (status === 204) return { data: null, status, location };

    let result;
    try {
      result = await response.json();
    } catch (error) {
      if (signal?.aborted || error?.name === 'AbortError') throw error;
    }

    if (!response.ok) {
      const error = result?.error;
      if (typeof error?.code === 'string' && typeof error.message === 'string') {
        throw new ApiError(error.message, { status, code: error.code, details: error.details });
      }
      throw new ApiError(`API isteği başarısız oldu (${status}).`, { status, code: 'HTTP_ERROR' });
    }

    if (!result || !Object.hasOwn(result, 'data')) {
      throw new ApiError('API yanıtı beklenen biçimde değil.', { status, code: 'INVALID_RESPONSE' });
    }
    return { data: result.data, status, location };
  };
}

export const apiClient = createApiClient(import.meta.env?.VITE_API_BASE_URL);
