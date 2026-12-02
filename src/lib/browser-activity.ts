'use client';

let temporaryId: string | undefined;

export function browserId() {
  try {
    const key = 'divevzla-visitor';
    const existing = window.localStorage.getItem(key);
    if (existing) return existing;
    const created = crypto.randomUUID();
    window.localStorage.setItem(key, created);
    return created;
  } catch {
    return temporaryId ??= crypto.randomUUID();
  }
}

export function recordActivity(event: { type: 'contact'; slug: string; channel: string } |
  { type: 'ad'; campaign: string; kind: 'impression' | 'click'; placement: string }) {
  try {
    const body = JSON.stringify({ ...event, visitor: browserId() });
    if (navigator.sendBeacon?.('/api/actividad', new Blob([body], { type: 'application/json' }))) return;
    void fetch('/api/actividad', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {});
  } catch {
    // Native navigation stays available if browser storage or analytics fails.
  }
}
