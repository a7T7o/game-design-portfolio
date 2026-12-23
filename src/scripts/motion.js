import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const html = document.documentElement;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ---------- Header state & scroll progress ---------- */
const header = document.querySelector('[data-header]');
const progress = document.querySelector('[data-scroll-progress]');

let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  window.requestAnimationFrame(() => {
    const y = window.scrollY || 0;
    if (header) header.classList.toggle('is-scrolled', y > 24);
    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      progress.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
    ticking = false;
  });
}
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll, { passive: true });
onScroll();

if (!reduce) {
  try {
    gsap.registerPlugin(ScrollTrigger);
    html.classList.add('js-motion');

    /* ---------- Hero entrance ---------- */
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    const heroItems = Array.from(document.querySelectorAll('[data-hero-item]'));
    if (heroItems.length) {
      tl.to(heroItems, { opacity: 1, y: 0, duration: 0.65, stagger: 0.07 }, 0);
    }
    const chars = Array.from(document.querySelectorAll('.hero-name .char'));
    if (chars.length) {
      gsap.fromTo(
        chars,
        { yPercent: 108, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.85, stagger: 0.06, delay: 0.05, ease: 'power3.out' },
      );
    }
    const heroCards = Array.from(document.querySelectorAll('[data-hero-card]'));
    if (heroCards.length) {
      tl.fromTo(
        heroCards,
        { y: 22, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.72, stagger: 0.07, clearProps: 'transform,opacity' },
        0.28,
      );
    }

    /* ---------- Scroll reveals ---------- */
    const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));
    if (revealEls.length) {
      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add('is-in');
                io.unobserve(entry.target);
              }
            });
          },
          { rootMargin: '0px 0px -6% 0px', threshold: 0.05 },
        );
        revealEls.forEach((el) => io.observe(el));
      } else {
        revealEls.forEach((el) => el.classList.add('is-in'));
      }
    }

    /* ---------- Work cover parallax (subtle) ---------- */
    const cover = document.querySelector('.work-cover');
    const coverImg = cover ? cover.querySelector('img') : null;
    if (cover && coverImg) {
      gsap.fromTo(
        coverImg,
        { yPercent: -3, scale: 1.06 },
        {
          yPercent: 3,
          scale: 1.06,
          ease: 'none',
          scrollTrigger: {
            trigger: cover,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        },
      );
    }

    window.__motionReady = true;
  } catch (error) {
    html.classList.remove('js-motion');
    console.warn('[motion] disabled:', error);
  }
} else {
  if (progress) progress.style.display = 'none';
}

/* ---------- Custom cursor: dot + trailing ring, no labels ---------- */
const cursor = document.querySelector('[data-cursor]');
if (cursor && finePointer && !reduce) {
  const dot = cursor.querySelector('.cursor-dot');
  const ring = cursor.querySelector('.cursor-ring');
  if (dot && ring) {
    html.classList.add('has-cursor');

    const dx = gsap.quickTo(dot, 'x', { duration: 0.06, ease: 'power2.out' });
    const dy = gsap.quickTo(dot, 'y', { duration: 0.06, ease: 'power2.out' });
    const rx = gsap.quickTo(ring, 'x', { duration: 0.36, ease: 'power3.out' });
    const ry = gsap.quickTo(ring, 'y', { duration: 0.36, ease: 'power3.out' });

    let shown = false;
    let hovered = false;
    let pressed = false;

    const syncScale = () => {
      const ringScale = pressed ? (hovered ? 1.25 : 0.84) : hovered ? 1.42 : 1;
      const dotScale = pressed ? 0.7 : hovered ? 0.58 : 1;
      gsap.to(ring, { scale: ringScale, duration: 0.3, ease: 'power3.out', overwrite: 'auto' });
      gsap.to(dot, { scale: dotScale, duration: 0.3, ease: 'power3.out', overwrite: 'auto' });
    };

    window.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType === 'touch') return;
        if (!shown) {
          shown = true;
          cursor.classList.add('is-on');
          gsap.to(cursor, { opacity: 1, duration: 0.18 });
        }
        dx(event.clientX);
        dy(event.clientY);
        rx(event.clientX);
        ry(event.clientY);
      },
      { passive: true },
    );

    document.addEventListener('pointerover', (event) => {
      const target = event.target instanceof Element ? event.target : null;
      const next = Boolean(target && target.closest('a, button, summary, [data-cursor]'));
      if (next !== hovered) {
        hovered = next;
        cursor.classList.toggle('is-hover', hovered);
        syncScale();
      }
    });

    window.addEventListener(
      'pointerdown',
      (event) => {
        if (event.pointerType === 'touch') return;
        pressed = true;
        syncScale();
      },
      { passive: true },
    );

    window.addEventListener(
      'pointerup',
      () => {
        if (!pressed) return;
        pressed = false;
        syncScale();
      },
      { passive: true },
    );

    document.addEventListener('mouseleave', () => {
      gsap.to(cursor, { opacity: 0, duration: 0.2 });
      shown = false;
    });
  }
}