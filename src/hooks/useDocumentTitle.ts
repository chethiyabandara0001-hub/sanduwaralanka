import { useEffect } from 'react';

export function useDocumentTitle(title: string): void {
  useEffect(() => {
    if (typeof document !== 'undefined' && title) {
      document.title = title;
    }
  }, [title]);
}
