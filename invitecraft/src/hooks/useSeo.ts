import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getSeo } from '@/data/seo';

/** Keep the tab title and description right while navigating inside the app. */
export function useSeo() {
  const { pathname } = useLocation();
  useEffect(() => {
    const seo = getSeo(pathname);
    document.title = seo.title;
    const set = (name: string, content: string) => {
      let tag = document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.name = name;
        document.head.append(tag);
      }
      tag.content = content;
    };
    set('description', seo.description);
    set('robots', seo.index ? 'index, follow' : 'noindex');
    window.scrollTo(0, 0);
  }, [pathname]);
}
