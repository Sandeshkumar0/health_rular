const key = 'mesys_health_data_v1';
const pending = key + '_pending';
let saving = false;

export async function syncSession() {
  if (saving) return;
  saving = true;
  try {
    while (localStorage.getItem(pending)) {
      const body = localStorage.getItem(key);
      if (!body) break;
      const response = await fetch('/api/session', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body,
      });
      if (!response.ok) throw new Error('Session save failed');
      if (body === localStorage.getItem(key)) localStorage.removeItem(pending);
    }
  } catch {
    console.warn('Demo changes saved locally. Sync will retry on reconnect or reload.');
  } finally {
    saving = false;
  }
}

export function saveSession(body) {
  localStorage.setItem(key, body);
  localStorage.setItem(pending, '1');
  void syncSession();
}

export async function restoreSession() {
  try {
    const response = await fetch('/api/session', { signal: AbortSignal.timeout(3000) });
    if (!response.ok) return;
    const data = await response.json();
    if (data && !localStorage.getItem(pending)) {
      localStorage.setItem(key, JSON.stringify(data));
    } else if (localStorage.getItem(key)) {
      localStorage.setItem(pending, '1');
      void syncSession();
    }
  } catch {
    console.warn('Using local demo data while the API is unavailable.');
  }
}

window.addEventListener('online', restoreSession);
