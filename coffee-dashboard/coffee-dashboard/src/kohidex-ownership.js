import { kohidexDb, kohidexRpc } from './lib/kohidexClient';

export function observeCatalogueOwnership(show) {
  if (!kohidexDb) { show([], 'guest'); return; }
  let revision = 0, pending, lastId;
  const refresh = (session) => {
    const current = ++revision;
    clearTimeout(pending);
    lastId = session?.user?.id;
    if (!lastId) { show([], 'guest'); return; }
    show([], 'loading');
    // Avoid re-entering Supabase Auth while it is notifying subscribers.
    pending = setTimeout(async () => {
      try {
        const ids = await kohidexRpc('ks_kohidex_owned_cards');
        if (current === revision) show(Array.isArray(ids) ? ids : [], 'ready');
      } catch {
        if (current === revision) show([], 'error');
      }
    }, 0);
  };
  kohidexDb.auth.onAuthStateChange((event, session) => {
    if (event === 'INITIAL_SESSION' || session?.user?.id !== lastId) refresh(session);
  });
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    const before = revision;
    kohidexDb.auth.getSession().then(({data, error}) => {
      if (before !== revision) return;
      if (error) show([], 'error'); else refresh(data?.session);
    }).catch(() => { if (before === revision) show([], 'error'); });
  });
}
