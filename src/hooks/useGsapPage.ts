import { useEffect, useLayoutEffect, useRef } from 'react';
import { animatePage } from '../services/gsap-motion';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export function useGsapPage<T extends HTMLElement = HTMLElement>(
  dependencyKey?: string
) {
  const containerRef = useRef<T | null>(null);

  useIsomorphicLayoutEffect(() => {
    const cleanup = animatePage(containerRef.current);
    return cleanup;
  }, [dependencyKey]);

  return containerRef;
}
