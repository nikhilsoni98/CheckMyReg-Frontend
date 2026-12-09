import { useEffect } from 'react';

export function useDocumentMeta({ lang = 'en', title, robots = 'noindex, nofollow' }) {
  useEffect(() => {
    document.documentElement.lang = lang;
    if (title) {
      document.title = title;
    }

    let robotsMeta = document.querySelector('meta[name="robots"]');
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.setAttribute('name', 'robots');
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.setAttribute('content', robots);
  }, [lang, title, robots]);
}
