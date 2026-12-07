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

  const hoverCleanups: Array<() => void> = [];
  const imgListeners: Array<{ el: HTMLImageElement; fn: () => void }> = [];

  const ctx = gsap.context(() => {
    // 0. Global Top Scroll Progress Bar (driven by ScrollTrigger scrub)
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
            scrub: 0.2,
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

    if (
      heroBadges.length ||
      heroTitles.length ||
      heroSubtitles.length ||
      heroActions.length ||
      heroVisuals.length ||
      heroTrust.length
    ) {
      const tl = gsap.timeline({
        delay: 0.08,
        defaults: { ease: 'power3.out' },
      });

      if (heroBadges.length) {
        tl.fromTo(
          heroBadges,
          { y: 24, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.65 },
          0
        );
      }

      if (heroTitles.length) {
        tl.fromTo(
          heroTitles,
          { y: 44, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.95 },
          0.1
        );
      }

      if (heroSubtitles.length) {
        tl.fromTo(
          heroSubtitles,
          { y: 30, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.8 },
          0.26
        );
      }

      if (heroActions.length) {
        tl.fromTo(
          heroActions,
          { y: 26, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.75 },
          0.38
        );
      }

      if (heroVisuals.length) {
        tl.fromTo(
          heroVisuals,
          { x: 40, scale: 1.06, autoAlpha: 0 },
          { x: 0, scale: 1, autoAlpha: 1, duration: 1.15, ease: 'power3.out' },
          0.12
        );
      }

      if (heroTrust.length) {
        tl.fromTo(
          heroTrust,
          { y: 32, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.8 },
          0.48
        );
      }
    }

    // 2. Section Headers
    const headings = root.querySelectorAll('[data-gsap="section-header"]');
    headings.forEach((header) => {
      gsap.fromTo(
        header,
        { y: 40, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: header,
            start: 'top 84%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    });

    // 3. Staggered Card Grids (independent of split-row so they never conflict)
    const grids = root.querySelectorAll('[data-gsap="stagger-grid"]');
    grids.forEach((grid) => {
      const cards = grid.querySelectorAll('[data-gsap-card]');
      if (!cards.length) return;

      gsap.fromTo(
        cards,
        { y: 50, scale: 0.94, autoAlpha: 0 },
        {
          y: 0,
          scale: 1,
          autoAlpha: 1,
          duration: 0.82,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: grid,
            start: 'top 85%',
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
        { y: 42, scale: 0.98, autoAlpha: 0 },
        {
          y: 0,
          scale: 1,
          autoAlpha: 1,
          duration: 0.88,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: block,
            start: 'top 84%',
            toggleActions: 'play none none reverse',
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
          { x: -46, autoAlpha: 0 },
          {
            x: 0,
            autoAlpha: 1,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: row,
              start: 'top 83%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      if (right) {
        gsap.fromTo(
          right,
          { x: 46, autoAlpha: 0 },
          {
            x: 0,
            autoAlpha: 1,
            duration: 0.9,
            delay: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: row,
              start: 'top 83%',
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
        { scale: 1.14, yPercent: -6 },
        {
          scale: 1.02,
          yPercent: 6,
          ease: 'none',
          scrollTrigger: {
            trigger: frame,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.7,
          },
        }
      );
    });

    // 7. Continuous Subtle Ambient Float (e.g. Floating Origin Badge Card)
    const floatingItems = root.querySelectorAll('[data-gsap="float"]');
    floatingItems.forEach((el) => {
      gsap.to(el, {
        y: -8,
        duration: 2.3,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    });

    // 8. Animated Metric Count-Up (replays cleanly when entering view)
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
          start: 'top 88%',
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

    // 9. Interactive GSAP Hover Lift on Featured Cards
    const hoverCards = root.querySelectorAll<HTMLElement>(
      '[data-gsap-hover="card"]'
    );
    hoverCards.forEach((card) => {
      const onEnter = () => {
        gsap.to(card, {
          y: -8,
          duration: 0.32,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      };
      const onLeave = () => {
        gsap.to(card, {
          y: 0,
          duration: 0.38,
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

  // Refresh ScrollTrigger whenever images finish loading or fonts settle
  const refresh = () => ScrollTrigger.refresh();
  const imgs = root.querySelectorAll<HTMLImageElement>('img');
  imgs.forEach((img) => {
    if (!img.complete) {
      img.addEventListener('load', refresh, { once: true });
      imgListeners.push({ el: img, fn: refresh });
    }
  });

  const t1 = window.setTimeout(refresh, 200);
  const t2 = window.setTimeout(refresh, 750);
  window.addEventListener('load', refresh);

  return () => {
    window.clearTimeout(t1);
    window.clearTimeout(t2);
    window.removeEventListener('load', refresh);
    imgListeners.forEach(({ el, fn }) => el.removeEventListener('load', fn));
    hoverCleanups.forEach((fn) => fn());
    ctx.revert();
  };
}

export function animateSwap(element: HTMLElement | null): void {
  if (typeof window === 'undefined' || !element) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  gsap.fromTo(
    element,
    { y: 18, autoAlpha: 0 },
    {
      y: 0,
      autoAlpha: 1,
      duration: 0.5,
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
    { y: 26, autoAlpha: 0 },
    {
      y: 0,
      autoAlpha: 1,
      duration: 0.55,
      stagger: 0.09,
      ease: 'power3.out',
      clearProps: 'transform,opacity,visibility',
    }
  );
}
