/*
  One place for talking to the OMWI API (the Express app in ../server).

  Every request goes to /api on the same site:
  - On Vercel, web/vercel.json forwards /api/* to the API on Render.
  - In `npm run dev`, astro.config.mjs forwards /api/* to API_PROXY_TARGET
    (your local API by default).
*/

export const API_BASE = '/api';

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/**
 * Calls the API and returns the parsed JSON body.
 * Throws ApiError with the API's own `message` when the response is not OK.
 */
export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_BASE}${path}`, { ...init, headers });
  const isJson = response.headers.get('Content-Type')?.includes('application/json');
  const body: unknown = isJson ? await response.json() : null;

  if (!response.ok) {
    const message =
      body && typeof body === 'object' && 'message' in body && typeof body.message === 'string'
        ? body.message
        : 'Something went wrong. Please try again.';
    throw new ApiError(message, response.status);
  }

  return body as T;
}

/*
  Content the admin edits (FAQ, contact details). Pages are built with
  built-in content; in the browser the saved content replaces it.
*/

// The API can be slow, or briefly fail, while it wakes from idle, so a
// failed request is tried again over about a minute before the page gives up.
const RETRY_DELAYS_MS = [2000, 5000, 10000, 20000, 30000];

/** Saved content, or null when the admin has not saved it yet (404) or the API stays unreachable. */
export async function getSaved<T>(path: string): Promise<T | null> {
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await api<T>(path);
    } catch (error) {
      const answered = error instanceof ApiError && error.status < 500;
      if (answered || attempt >= RETRY_DELAYS_MS.length) return null;
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAYS_MS[attempt]));
    }
  }
}

/**
 * Hides `elements` until `loading` settles, so visitors do not read built-in
 * content that the admin has replaced. After `maxMs` they show anyway (with
 * the built-in content), and the saved content still replaces it if it comes.
 */
export function hideWhileLoading(elements: HTMLElement[], loading: Promise<unknown>, maxMs = 4000): void {
  const setHidden = (hidden: boolean) =>
    elements.forEach((el) => {
      el.style.visibility = hidden ? 'hidden' : '';
      el.toggleAttribute('aria-busy', hidden);
    });
  setHidden(true);
  const timer = setTimeout(() => setHidden(false), maxMs);
  void loading.finally(() => {
    clearTimeout(timer);
    setHidden(false);
  });
}
