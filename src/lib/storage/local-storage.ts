const PREFIX = 'msceph_';

export function getItem<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function setItem<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(PREFIX + key, JSON.stringify(value));
}

export function removeItem(key: string): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(PREFIX + key);
}

export function getStorageUsage(): { usedBytes: number; percentage: number } {
  if (typeof window === 'undefined') return { usedBytes: 0, percentage: 0 };
  let total = 0;
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith(PREFIX)) {
      total += (localStorage.getItem(key) ?? '').length * 2;
    }
  }
  return { usedBytes: total, percentage: (total / (5 * 1024 * 1024)) * 100 };
}

export function exportAll(): string {
  if (typeof window === 'undefined') return '{}';
  const data: Record<string, unknown> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith(PREFIX)) {
      try {
        data[key.slice(PREFIX.length)] = JSON.parse(localStorage.getItem(key) ?? 'null');
      } catch {
        data[key.slice(PREFIX.length)] = localStorage.getItem(key);
      }
    }
  }
  return JSON.stringify(data, null, 2);
}

export function importAll(json: string): void {
  if (typeof window === 'undefined') return;
  const data = JSON.parse(json) as Record<string, unknown>;
  for (const [key, value] of Object.entries(data)) {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  }
}
