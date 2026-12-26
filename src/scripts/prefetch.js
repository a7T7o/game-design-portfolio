/* =========================================================
   Navigation prefetch / prerender
   - After load + idle: prerender the other primary pages (Chromium)
     or low-priority prefetch them (fallback)
   - Prefetch project detail pages, plus any link the pointer heads toward
   - Skipped for save-data / 2G connections and prerendered docs
   ========================================================= */

const html = document.documentElement;
const base = html.dataset.base || '/';

if (!document.prerendering) init();

function init() {
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const saveData =
    window.matchMedia('(prefers-reduced-data: reduce)').matches ||
    Boolean(conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '')));
  if (saveData) return;

  const current = normalize(location.origin + location.pathname);
  const primary = [
    base,
    base + 'works/',
    base + 'games/',
    base + 'archive/',
    base + 'resume/',
    base + 'contact/',
  ]
    .map((p) => normalize(new URL(p, location.origin).href))
    .filter((u) => u !== current);

  const details = Array.from(document.querySelectorAll('a[href]'))
    .map((a) => {
      try {
        const u = new URL(a.href, location.href);
        if (u.origin !== location.origin) return '';
        if (!/\/work\/[^/]+\/$/.test(u.pathname)) return '';
        return normalize(u.href);
      } catch {
        return '';
      }
    })
    .filter((u, i, arr) => u && u !== current && arr.indexOf(u) === i)
    .slice(0, 4);

  const touched = new Set();

  const prefetch = (url, force = false) => {
    if (!url || url === current) return;
    const key = normalize(url);
    if (touched.has(key)) return;
    touched.add(key);
    if (!force && current.startsWith(key)) return;
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = key;
    link.as = 'document';
    link.crossOrigin = 'anonymous';
    document.head.appendChild(link);
  };

  const supportsSpeculation =
    'supports' in HTMLScriptElement && HTMLScriptElement.supports('speculationrules');
  const isMobile = window.matchMedia('(max-width: 900px)').matches;

  const runIdle = () => {
    if (supportsSpeculation && !isMobile) {
      const script = document.createElement('script');
      script.type = 'speculationrules';
      script.textContent = JSON.stringify({
        prerender: [
          {
            source: 'list',
            urls: primary,
            eagerness: 'immediate',
          },
        ],
      });
      document.head.appendChild(script);
    } else {
      primary.forEach((url) => prefetch(url));
    }
    details.forEach((url) => prefetch(url));
    window.__prefetch = { primary, details, mode: supportsSpeculation && !isMobile ? 'prerender' : 'prefetch' };
  };

  const schedule = () => {
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(runIdle, { timeout: 2200 });
    } else {
      window.setTimeout(runIdle, 900);
    }
  };

  if (document.readyState === 'complete') schedule();
  else window.addEventListener('load', schedule, { once: true });

  // Hover / focus intent: immediately prefetch the link the user is aiming at.
  let hoverTimer = 0;
  const onIntent = (event) => {
    const target = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!target || target.target === '_blank' || target.hasAttribute('download')) return;
    let url;
    try {
      const next = new URL(target.href, location.href);
      if (next.origin !== location.origin) return;
      url = normalize(next.href.split('#')[0]);
    } catch {
      return;
    }
    if (!url || url === current) return;
    window.clearTimeout(hoverTimer);
    hoverTimer = window.setTimeout(() => prefetch(url), 55);
  };
  document.addEventListener('pointerover', onIntent, { passive: true });
  document.addEventListener('focusin', onIntent, { passive: true });
  document.addEventListener('touchstart', onIntent, { passive: true });
}

function normalize(url) {
  const u = new URL(url, location.href);
  u.hash = '';
  return u.href;
}