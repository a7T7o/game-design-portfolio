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
    const chars = Array.from(document.querySelectorAll('.hero-name .char'));
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    const heroItems = Array.from(document.querySelectorAll('[data-hero-item]'));
    if (heroItems.length) {
      tl.to(heroItems, { opacity: 1, y: 0, duration: 0.72, stagger: 0.07 }, 0);
    }
    if (chars.length) {
      gsap.fromTo(
        chars,
        { yPercent: 110, rotation: 2, opacity: 0 },
        { yPercent: 0, rotation: 0, opacity: 1, duration: 0.95, stagger: 0.09, delay: 0.08, ease: 'power3.out' },
      );
    }
    const heroCards = Array.from(document.querySelectorAll('[data-hero-card]'));
    if (heroCards.length) {
      tl.fromTo(
        heroCards,
        { y: 36, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.85, stagger: 0.08, clearProps: 'transform,opacity' },
        0.42,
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

    /* ---------- Work cover parallax ---------- */
    const cover = document.querySelector('.work-cover');
    const coverImg = cover ? cover.querySelector('img') : null;
    if (cover && coverImg) {
      gsap.fromTo(
        coverImg,
        { yPercent: -4, scale: 1.07 },
        {
          yPercent: 4,
          scale: 1.07,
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

    /* ---------- Pointer tilt on selected work covers ---------- */
    if (finePointer) {
      document.querySelectorAll('[data-tilt]').forEach((el) => {
        el.style.transformPerspective = '900px';
        const qx = gsap.quickTo(el, 'rotationY', { duration: 0.5, ease: 'power3.out' });
        const qy = gsap.quickTo(el, 'rotationX', { duration: 0.5, ease: 'power3.out' });
        el.addEventListener('pointermove', (event) => {
          const r = el.getBoundingClientRect();
          const px = (event.clientX - r.left) / r.width - 0.5;
          const py = (event.clientY - r.top) / r.height - 0.5;
          qx(px * 4);
          qy(py * -4);
        });
        el.addEventListener('pointerleave', () => {
          qx(0);
          qy(0);
        });
      });
    }

    window.__motionReady = true;
  } catch (error) {
    html.classList.remove('js-motion');
    console.warn('[motion] disabled:', error);
  }
} else if (progress) {
  /* 减少动效时进度条只做静态提示 */
  progress.style.display = 'none';
}

/* ---------- Custom cursor (fine pointer, no reduced motion) ---------- */
const cursor = document.querySelector('[data-cursor]');
if (cursor && finePointer && !reduce) {
  const dot = cursor.querySelector('.cursor-dot');
  const ring = cursor.querySelector('.cursor-ring');
  const label = cursor.querySelector('.cursor-ring span');
  if (dot && ring && label) {
    html.classList.add('has-cursor');
    const dx = gsap.quickTo(dot, 'x', { duration: 0.1, ease: 'power2.out' });
    const dy = gsap.quickTo(dot, 'y', { duration: 0.1, ease: 'power2.out' });
    const rx = gsap.quickTo(ring, 'x', { duration: 0.42, ease: 'power3.out' });
    const ry = gsap.quickTo(ring, 'y', { duration: 0.42, ease: 'power3.out' });

    let shown = false;
    window.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType === 'touch') return;
        if (!shown) {
          shown = true;
          gsap.to(cursor, { opacity: 1, duration: 0.2 });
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
      const labelHost = target ? target.closest('[data-cursor-label]') : null;
      const link = target ? target.closest('a, button, summary') : null;
      if (labelHost) {
        label.textContent = labelHost.dataset.cursorLabel || '';
        cursor.classList.add('is-label');
        cursor.classList.remove('is-link');
      } else if (link) {
        cursor.classList.add('is-link');
        cursor.classList.remove('is-label');
      } else {
        cursor.classList.remove('is-link', 'is-label');
      }
    });

    document.addEventListener('mouseleave', () => {
      gsap.to(cursor, { opacity: 0, duration: 0.2 });
      shown = false;
    });
  }
}