// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  animateFilterTransition,
  animatePage,
  animateSwap,
} from './gsap-motion';

describe('GSAP motion service', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <header><div data-gsap="scroll-progress"></div></header>
      <main id="page-root">
        <section>
          <div data-gsap="hero-badge">Badge</div>
          <h1 data-gsap="hero-title">Headline</h1>
          <p data-gsap="hero-subtitle">Subtitle</p>
          <div data-gsap="hero-actions"><button>CTA</button></div>
          <div data-gsap="hero-visual">
            <div data-gsap="parallax-frame"><img data-gsap-image src="/test.jpg" alt="test" /></div>
          </div>
          <div data-gsap="hero-trust">
            <div data-gsap="hero-trust-item">Item 1</div>
            <div data-gsap="hero-trust-item">Item 2</div>
          </div>
        </section>
        <section data-gsap="stagger-grid">
          <div data-gsap-card data-gsap-hover="card">Card 1</div>
          <div data-gsap-card data-gsap-hover="card">Card 2</div>
        </section>
        <section data-gsap="split-row">
          <div data-gsap-col="left">
            <div data-gsap="float">Floating Badge</div>
          </div>
          <div data-gsap-col="right">
            <span data-gsap="count-up" data-gsap-value="100%">100%</span>
          </div>
        </section>
        <section data-gsap="reveal" id="swap-box">
          <div data-filter-item>Filter item</div>
        </section>
      </main>
    `;

    // Simulate OS reduced motion enabled to confirm animations still initialize reliably
    window.matchMedia = () =>
      ({
        matches: true,
        media: '(prefers-reduced-motion: reduce)',
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }) as MediaQueryList;
  });

  afterEach(() => {
    ScrollTrigger.getAll().forEach((st) => st.kill());
    document.body.innerHTML = '';
  });

  it('initializes GSAP timelines, ScrollTriggers, and cleans them up cleanly', () => {
    const root = document.getElementById('page-root');
    const cleanup = animatePage(root);

    // ScrollTriggers registered: progress bar, stagger-grid, split-row left/right, reveal, parallax, count-up
    expect(ScrollTrigger.getAll().length).toBeGreaterThanOrEqual(6);

    const heroTitle = document.querySelector<HTMLElement>(
      '[data-gsap="hero-title"]'
    );
    expect(heroTitle?.style.transform).toContain('translate');

    cleanup();
    expect(ScrollTrigger.getAll().length).toBe(0);
  });

  it('animates testimonial swap and filter transitions without throwing', () => {
    const swapBox = document.getElementById('swap-box');
    expect(() => animateSwap(swapBox, 'next')).not.toThrow();
    expect(() => animateSwap(swapBox, 'prev')).not.toThrow();
    expect(() => animateFilterTransition(swapBox)).not.toThrow();
  });
});
