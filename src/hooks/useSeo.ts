import { useEffect } from 'react';

interface SeoOptions {
  title: string;
  description?: string;
  canonicalPath?: string;
}

export function useSeo({ title, description, canonicalPath }: SeoOptions): void {
  useEffect(() => {
    if (typeof document === 'undefined') return;

    document.title = title;

    if (description) {
      let metaDesc = document.querySelector<HTMLMetaElement>(
        'meta[name="description"]'
      );
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.name = 'description';
        document.head.appendChild(metaDesc);
      }
      metaDesc.content = description;
    }

    if (canonicalPath) {
      let canonical = document.querySelector<HTMLLinkElement>(
        'link[rel="canonical"]'
      );
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.rel = 'canonical';
        document.head.appendChild(canonical);
      }
      const origin =
        typeof window !== 'undefined' && window.location.origin
          ? window.location.origin
          : 'https://sanduwaralanka.com';
      canonical.href = `${origin}${canonicalPath}`;
    }
  }, [title, description, canonicalPath]);
}
