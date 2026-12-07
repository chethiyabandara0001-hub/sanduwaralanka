import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let registered = false;

export function ensureGsapRegistered(): void {
  if (typeof window === 'undefined' || registered) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  registered = true;
}

export function refreshScrollTriggers(): void {
  if (typeof window === 'undefined') return;
  ensureGsapRegistered();
  ScrollTrigger.refresh();
}

export function animatePage(root: HTMLElement | null): () => void {
  if (typeof window === 'undefined' || !root) {
    return () => undefined;
  }

  ensureGsapRegistered();

  const hoverCleanups: Array<() => void> = [];
  const imgListeners: Array<{ el: HTMLImageElement; fn: () => void }> = [];
  let resizeDebounce: number | null = null;
  let resizeObserver: ResizeObserver | null = null;

  const ctx = gsap.context(() => {
    // 0. Global Top Scroll Progress Bar (driven by GSAP ScrollTrigger scrub)
    const progressBar = document.querySelector<HTMLElement>(
      '[data-gsap="scroll-progress"]'
    );
    if (progressBar) {
      gsap.fromTo(
        progressBar,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: document.documentElement,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.15,
          },
        }
      );
    }

    // 1. Choreographed Above-the-Fold Hero Entrance
    const heroBadges = root.querySelectorAll('[data-gsap="hero-badge"]');
    const heroTitles = root.querySelectorAll('[data-gsap="hero-title"]');
    const heroSubtitles = root.querySelectorAll('[data-gsap="hero-subtitle"]');
    const heroActions = root.querySelectorAll('[data-gsap="hero-actions"]');
    const heroVisuals = root.querySelectorAll('[data-gsap="hero-visual"]');
    const heroTrust = root.querySelectorAll('[data-gsap="hero-trust"]');
    const heroTrustItems = root.querySelectorAll('[data-gsap="hero-trust-item"]');
    const heroStrip = root.querySelectorAll('[data-gsap="hero-strip"]');

    if (
      heroBadges.length ||
      heroTitles.length ||
      heroSubtitles.length ||
      heroActions.length ||
      heroVisuals.length ||
      heroTrust.length ||
      heroStrip.length
    ) {
      const tl = gsap.timeline({
        delay: 0.12,
        defaults: { ease: 'power3.out' },
      });

      if (heroBadges.length) {
        tl.fromTo(
          heroBadges,
          { y: 28, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.65 },
          0
        );
      }

      if (heroTitles.length) {
        tl.fromTo(
          heroTitles,
          { y: 52, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 1.0, ease: 'power4.out' },
          0.08
        );
      }

      if (heroSubtitles.length) {
        tl.fromTo(
          heroSubtitles,
          { y: 34, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.85 },
          0.26
        );
      }

      if (heroActions.length) {
        tl.fromTo(
          heroActions,
          { y: 28, scale: 0.95, autoAlpha: 0 },
          { y: 0, scale: 1, autoAlpha: 1, duration: 0.78, ease: 'back.out(1.4)' },
          0.38
        );
      }

      if (heroVisuals.length) {
        tl.fromTo(
          heroVisuals,
          { autoAlpha: 0 },
          {
            autoAlpha: 1,
            duration: 0.75,
            ease: 'power2.out',
          },
          0.08
        );
      }

      if (heroTrust.length) {
        tl.fromTo(
          heroTrust,
          { y: 36, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.8 },
          0.48
        );
      }

      if (heroTrustItems.length) {
        tl.fromTo(
          heroTrustItems,
          { y: 18, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.55, stagger: 0.1 },
          0.62
        );
      }

      if (heroStrip.length) {
        tl.fromTo(
          heroStrip,
          { y: 14, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.55, ease: 'power2.out' },
          0.32
        );
      }
    }

    // 2. Section Headers
    const headings = root.querySelectorAll('[data-gsap="section-header"]');
    headings.forEach((header) => {
      gsap.fromTo(
        header,
        { y: 44, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: header,
            start: 'top 86%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    });

    // 3. Staggered Card Grids
    const grids = root.querySelectorAll('[data-gsap="stagger-grid"]');
    grids.forEach((grid) => {
      const cards = grid.querySelectorAll('[data-gsap-card]');
      if (!cards.length) return;

      gsap.fromTo(
        cards,
        { y: 58, scale: 0.92, autoAlpha: 0 },
        {
          y: 0,
          scale: 1,
          autoAlpha: 1,
          duration: 0.85,
          stagger: 0.13,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: grid,
            start: 'top 86%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    });

    // 4. Generic Block Reveals
    const reveals = root.querySelectorAll('[data-gsap="reveal"]');
    reveals.forEach((block) => {
      gsap.fromTo(
        block,
        { y: 28, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.8,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: block,
            start: 'top 88%',
            toggleActions: 'play none none none',
          },
        }
      );
    });

    // 5. Split Column Entrances
    const splitBlocks = root.querySelectorAll('[data-gsap="split-row"]');
    splitBlocks.forEach((row) => {
      const left = row.querySelector('[data-gsap-col="left"]');
      const right = row.querySelector('[data-gsap-col="right"]');

      if (left) {
        gsap.fromTo(
          left,
          { x: -52, autoAlpha: 0 },
          {
            x: 0,
            autoAlpha: 1,
            duration: 0.92,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: row,
              start: 'top 84%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      if (right) {
        gsap.fromTo(
          right,
          { x: 52, autoAlpha: 0 },
          {
            x: 0,
            autoAlpha: 1,
            duration: 0.92,
            delay: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: row,
              start: 'top 84%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }
    });

    // 6. Scrubbed Parallax Photographic Frames
    const parallaxFrames = root.querySelectorAll('[data-gsap="parallax-frame"]');
    parallaxFrames.forEach((frame) => {
      const img = frame.querySelector('[data-gsap-image]');
      if (!img) return;

      gsap.fromTo(
        img,
        { scale: 1.15, yPercent: -7 },
        {
          scale: 1.02,
          yPercent: 7,
          ease: 'none',
          scrollTrigger: {
            trigger: frame,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.65,
          },
        }
      );
    });

    // 7. Continuous Subtle Ambient Float
    const floatingItems = root.querySelectorAll('[data-gsap="float"]');
    floatingItems.forEach((el) => {
      gsap.to(el, {
        y: -10,
        duration: 2.2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    });

    // 8. Animated Metric Count-Up
    const counters = root.querySelectorAll<HTMLElement>('[data-gsap="count-up"]');
    counters.forEach((counterEl) => {
      const rawText = (
        counterEl.dataset.gsapValue ||
        counterEl.textContent ||
        ''
      ).trim();
      const match = rawText.match(/^(\d+)(.*)$/);
      if (!match) return;

      const target = parseInt(match[1], 10);
      const suffix = match[2] || '';
      const state = { val: 0 };

      gsap.to(state, {
        val: target,
        duration: 1.5,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: counterEl,
          start: 'top 90%',
          toggleActions: 'restart none none reset',
        },
        onUpdate: () => {
          counterEl.textContent = `${Math.round(state.val)}${suffix}`;
        },
        onComplete: () => {
          counterEl.textContent = rawText;
        },
      });
    });

    // 9. Interactive GSAP Hover Lift on Cards
    const hoverCards = root.querySelectorAll<HTMLElement>(
      '[data-gsap-hover="card"]'
    );
    hoverCards.forEach((card) => {
      const onEnter = () => {
        gsap.to(card, {
          y: -10,
          scale: 1.02,
          duration: 0.34,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      };
      const onLeave = () => {
        gsap.to(card, {
          y: 0,
          scale: 1,
          duration: 0.42,
          ease: 'power3.out',
          overwrite: 'auto',
        });
      };
      card.addEventListener('mouseenter', onEnter);
      card.addEventListener('mouseleave', onLeave);
      hoverCleanups.push(() => {
        card.removeEventListener('mouseenter', onEnter);
        card.removeEventListener('mouseleave', onLeave);
      });
    });
  }, root);

  const scheduleRefresh = () => {
    if (resizeDebounce !== null) {
      window.clearTimeout(resizeDebounce);
    }
    resizeDebounce = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 80);
  };

  // Watch layout height changes (lazy images, Firestore content updates, fonts)
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(scheduleRefresh);
    resizeObserver.observe(root);
  }

  const imgs = root.querySelectorAll<HTMLImageElement>('img');
  imgs.forEach((img) => {
    if (!img.complete) {
      img.addEventListener('load', scheduleRefresh, { once: true });
      imgListeners.push({ el: img, fn: scheduleRefresh });
    }
  });

  const t1 = window.setTimeout(() => ScrollTrigger.refresh(), 200);
  const t2 = window.setTimeout(() => ScrollTrigger.refresh(), 800);
  window.addEventListener('load', scheduleRefresh);

  return () => {
    window.clearTimeout(t1);
    window.clearTimeout(t2);
    if (resizeDebounce !== null) {
      window.clearTimeout(resizeDebounce);
    }
    if (resizeObserver) {
      resizeObserver.disconnect();
    }
    window.removeEventListener('load', scheduleRefresh);
    imgListeners.forEach(({ el, fn }) => el.removeEventListener('load', fn));
    hoverCleanups.forEach((fn) => fn());
    ctx.revert();
  };
}

export function animateSwap(
  element: HTMLElement | null,
  direction: 'next' | 'prev' = 'next'
): void {
  if (typeof window === 'undefined' || !element) return;

  const xOffset = direction === 'next' ? 28 : -28;
  gsap.fromTo(
    element,
    { x: xOffset, autoAlpha: 0 },
    {
      x: 0,
      autoAlpha: 1,
      duration: 0.52,
      ease: 'power3.out',
      clearProps: 'transform,opacity,visibility',
    }
  );
}

export function animateProductCarouselSlide(
  container: HTMLElement | null,
  direction: 'next' | 'prev' = 'next'
): void {
  if (typeof window === 'undefined' || !container) return;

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

  const items = container.querySelectorAll('[data-filter-item]');
  if (!items.length) return;

  gsap.fromTo(
    items,
    { y: 28, scale: 0.97, autoAlpha: 0 },
    {
      y: 0,
      scale: 1,
      autoAlpha: 1,
      duration: 0.58,
      stagger: 0.09,
      ease: 'power3.out',
      clearProps: 'transform,opacity,visibility',
    }
  );
}
