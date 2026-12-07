import { useEffect, useRef } from 'react';
import { animatePage } from '../services/gsap-motion';

export function useGsapPage<T extends HTMLElement = HTMLElement>() {
  const containerRef = useRef<T | null>(null);

  useEffect(() => {
    const cleanup = animatePage(containerRef.current);
    return cleanup;
  }, []);

  return containerRef;
}
