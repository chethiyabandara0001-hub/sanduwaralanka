import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let registered = false;

function ensureGsapRegistered(): void {
  if (typeof window === 'undefined' || registered) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  registered = true;
}

export function animatePage(root: HTMLElement | null): () => void {
  if (typeof window === 'undefined' || !root) {
    return () => undefined;
  }

  ensureGsapRegistered();

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return () => undefined;
  }

  let ctx: gsap.Context | null = null;

  const timer = window.setTimeout(() => {
    ctx = gsap.context(() => {
      const heroBadges = root.querySelectorAll('[data-gsap="hero-badge"]');
      const heroTitles = root.querySelectorAll('[data-gsap="hero-title"]');
      const heroSubtitles = root.querySelectorAll('[data-gsap="hero-subtitle"]');
      const heroActions = root.querySelectorAll('[data-gsap="hero-actions"]');
      const heroVisuals = root.querySelectorAll('[data-gsap="hero-visual"]');

      if (
        heroBadges.length ||
        heroTitles.length ||
        heroSubtitles.length ||
        heroActions.length ||
        heroVisuals.length
      ) {
        const tl = gsap.timeline({
          defaults: { ease: 'power3.out' },
        });

        if (heroBadges.length) {
          tl.fromTo(
            heroBadges,
            { y: 18, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.65, clearProps: 'transform,opacity,visibility' },
            0.05
          );
        }

        if (heroTitles.length) {
          tl.fromTo(
            heroTitles,
            { y: 30, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.85, clearProps: 'transform,opacity,visibility' },
            0.14
          );
        }

        if (heroSubtitles.length) {
          tl.fromTo(
            heroSubtitles,
            { y: 22, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.75, clearProps: 'transform,opacity,visibility' },
            0.26
          );
        }

        if (heroActions.length) {
          tl.fromTo(
            heroActions,
            { y: 18, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.7, clearProps: 'transform,opacity,visibility' },
            0.36
          );
        }

        if (heroVisuals.length) {
          tl.fromTo(
            heroVisuals,
            { y: 26, scale: 0.98, autoAlpha: 0 },
            {
              y: 0,
              scale: 1,
              autoAlpha: 1,
              duration: 0.9,
              ease: 'power2.out',
              clearProps: 'transform,opacity,visibility',
            },
            0.22
          );
        }
      }

      const headings = root.querySelectorAll('[data-gsap="section-header"]');
      headings.forEach((header) => {
        gsap.fromTo(
          header,
          { y: 30, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.8,
            ease: 'power3.out',
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: {
              trigger: header,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });

      const grids = root.querySelectorAll('[data-gsap="stagger-grid"]');
      grids.forEach((grid) => {
        const cards = grid.querySelectorAll('[data-gsap-card]');
        if (!cards.length) return;

        gsap.fromTo(
          cards,
          { y: 34, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.75,
            stagger: 0.1,
            ease: 'power3.out',
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: {
              trigger: grid,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });

      const reveals = root.querySelectorAll('[data-gsap="reveal"]');
      reveals.forEach((block) => {
        gsap.fromTo(
          block,
          { y: 28, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.85,
            ease: 'power3.out',
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: {
              trigger: block,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });

      const splitBlocks = root.querySelectorAll('[data-gsap="split-row"]');
      splitBlocks.forEach((row) => {
        const left = row.querySelector('[data-gsap-col="left"]');
        const right = row.querySelector('[data-gsap-col="right"]');

        if (left) {
          gsap.fromTo(
            left,
            { x: -24, autoAlpha: 0 },
            {
              x: 0,
              autoAlpha: 1,
              duration: 0.85,
              ease: 'power3.out',
              clearProps: 'transform,opacity,visibility',
              scrollTrigger: {
                trigger: row,
                start: 'top 85%',
                once: true,
              },
            }
          );
        }

        if (right) {
          gsap.fromTo(
            right,
            { x: 24, autoAlpha: 0 },
            {
              x: 0,
              autoAlpha: 1,
              duration: 0.85,
              delay: 0.08,
              ease: 'power3.out',
              clearProps: 'transform,opacity,visibility',
              scrollTrigger: {
                trigger: row,
                start: 'top 85%',
                once: true,
              },
            }
          );
        }
      });

      const parallaxFrames = root.querySelectorAll('[data-gsap="parallax-frame"]');
      parallaxFrames.forEach((frame) => {
        const img = frame.querySelector('[data-gsap-image]');
        if (!img) return;

        gsap.fromTo(
          img,
          { scale: 1.07, yPercent: -3 },
          {
            scale: 1.0,
            yPercent: 3,
            ease: 'none',
            scrollTrigger: {
              trigger: frame,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
            },
          }
        );
      });

      ScrollTrigger.refresh();
    }, root);
  }, 30);

  return () => {
    window.clearTimeout(timer);
    if (ctx) {
      ctx.revert();
    }
  };
}

export function animateSwap(element: HTMLElement | null): void {
  if (typeof window === 'undefined' || !element) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  gsap.fromTo(
    element,
    { y: 14, autoAlpha: 0 },
    {
      y: 0,
      autoAlpha: 1,
      duration: 0.5,
      ease: 'power2.out',
      clearProps: 'transform,opacity,visibility',
    }
  );
}

export function animateProductCarouselSlide(
  container: HTMLElement | null,
  direction: 'next' | 'prev' = 'next'
): void {
  if (typeof window === 'undefined' || !container) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const cards = container.querySelectorAll('[data-carousel-card]');
  const xOffset = direction === 'next' ? 32 : -32;

  if (cards.length) {
    gsap.fromTo(
      cards,
      { x: xOffset, autoAlpha: 0, scale: 0.985 },
      {
        x: 0,
        autoAlpha: 1,
        scale: 1,
        duration: 0.55,
        stagger: 0.07,
        ease: 'power3.out',
        clearProps: 'transform,opacity,visibility',
      }
    );
  } else {
    gsap.fromTo(
      container,
      { x: xOffset, autoAlpha: 0 },
      {
        x: 0,
        autoAlpha: 1,
        duration: 0.5,
        ease: 'power3.out',
        clearProps: 'transform,opacity,visibility',
      }
    );
  }
}

export function animateFilterTransition(container: HTMLElement | null): void {
  if (typeof window === 'undefined' || !container) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const items = container.querySelectorAll('[data-filter-item]');
  if (!items.length) return;

  gsap.fromTo(
    items,
    { y: 24, autoAlpha: 0 },
    {
      y: 0,
      autoAlpha: 1,
      duration: 0.55,
      stagger: 0.08,
      ease: 'power3.out',
      clearProps: 'transform,opacity,visibility',
    }
  );
}
