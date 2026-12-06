import { useEffect } from 'react';

/**
 * Injects `<meta name="robots" content="noindex, nofollow" />` while mounted
 * so admin routes are never indexed by search engines.
 */
export function useNoIndex() {
  useEffect(() => {
    let meta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const created = !meta;
    const previousContent = meta?.getAttribute('content') ?? null;

    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'robots';
      document.head.appendChild(meta);
    }
    meta.content = 'noindex, nofollow';

    return () => {
      if (!meta) return;
      if (created) {
        meta.remove();
      } else if (previousContent !== null) {
        meta.content = previousContent;
      } else {
        meta.removeAttribute('content');
      }
    };
  }, []);
}
