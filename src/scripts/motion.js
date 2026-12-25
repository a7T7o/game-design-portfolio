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

/* ---------- Homepage project cover carousel ---------- */
const galleryRoot = document.querySelector('[data-gallery-root]');
if (galleryRoot && !reduce) {
  const galleries = Array.from(document.querySelectorAll('.hero-card [data-gallery]')).filter(
    (gallery) => gallery.querySelectorAll('.hero-card-img').length > 1,
  );

  if (galleries.length) {
    const toggle = galleryRoot.querySelector('[data-gallery-toggle]');
    const toggleLabel = toggle ? toggle.querySelector('[data-gallery-toggle-label]') : null;
    const perSlide = 4400;
    let globalPaused = false;

    const states = galleries.map((gallery) => {
      const card = gallery.closest('.hero-card');
      return {
        gallery,
        card,
        images: Array.from(gallery.querySelectorAll('.hero-card-img')),
        dots: Array.from(gallery.querySelectorAll('[data-gallery-dot]')),
        index: 0,
        timer: 0,
        hovered: false,
        focusWithin: false,
        inView: true,
      };
    });

    const paint = (state, nextIndex) => {
      const total = state.images.length;
      state.index = (nextIndex + total) % total;
      state.images.forEach((img, i) => {
        const active = i === state.index;
        img.classList.toggle('is-active', active);
        img.alt = active ? img.dataset.alt || '' : '';
        img.setAttribute('aria-hidden', active ? 'false' : 'true');
      });
      state.dots.forEach((dot, i) => dot.classList.toggle('is-active', i === state.index));
    };

    const clear = (state) => {
      if (state.timer) {
        window.clearTimeout(state.timer);
        state.timer = 0;
      }
    };

    const schedule = (state, delay = perSlide) => {
      clear(state);
      if (
        globalPaused ||
        state.hovered ||
        state.focusWithin ||
        !state.inView ||
        document.hidden ||
        state.images.length < 2
      ) {
        return;
      }
      state.timer = window.setTimeout(() => {
        paint(state, state.index + 1);
        schedule(state);
      }, delay);
    };

    states.forEach((state) => {
      paint(state, 0);
      schedule(state, perSlide + states.indexOf(state) * 850);

      if (state.card) {
        state.card.addEventListener('pointerenter', (event) => {
          if (event.pointerType !== 'mouse') return;
          state.hovered = true;
          clear(state);
        });

        state.card.addEventListener('pointerleave', (event) => {
          if (event.pointerType !== 'mouse') return;
          state.hovered = false;
          schedule(state);
        });

        state.card.addEventListener('focusin', () => {
          state.focusWithin = true;
          clear(state);
        });

        state.card.addEventListener('focusout', (event) => {
          if (state.card && event.relatedTarget instanceof Node && state.card.contains(event.relatedTarget)) {
            return;
          }
          state.focusWithin = false;
          schedule(state);
        });
      }
    });

    if ('IntersectionObserver' in window) {
      const cardObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const state = states.find((item) => item.card === entry.target);
            if (!state) return;
            if (entry.isIntersecting === state.inView) return;
            state.inView = entry.isIntersecting;
            if (state.inView) schedule(state);
            else clear(state);
          });
        },
        { threshold: 0.05 },
      );
      states.forEach((state) => {
        if (state.card) cardObserver.observe(state.card);
      });
    }

    document.addEventListener('visibilitychange', () => {
      states.forEach((state) => {
        if (document.hidden) clear(state);
        else schedule(state);
      });
    });

    galleryRoot.classList.add('has-gallery');

    if (toggle) {
      toggle.addEventListener('click', () => {
        globalPaused = !globalPaused;
        toggle.setAttribute('aria-pressed', String(globalPaused));
        toggle.setAttribute('aria-label', globalPaused ? '继续项目封面自动轮播' : '暂停项目封面自动轮播');
        if (toggleLabel) toggleLabel.textContent = globalPaused ? '继续轮播' : '暂停轮播';
        states.forEach((state) => {
          if (globalPaused) clear(state);
          else schedule(state);
        });
      });
    }
  }
}

/* ---------- Video dialog (homepage) ---------- */
const videoDialog = document.querySelector('[data-video-dialog]');
if (videoDialog) {
  const player = videoDialog.querySelector('[data-video-player]');
  const title = videoDialog.querySelector('[data-video-title]');
  const meta = videoDialog.querySelector('[data-video-meta]');
  const fullLink = videoDialog.querySelector('[data-video-full]');
  const closeButton = videoDialog.querySelector('[data-video-close]');
  let lastTrigger = null;

  const closeDialog = () => {
    if (videoDialog.open && typeof videoDialog.close === 'function') {
      videoDialog.close();
      return;
    }
    videoDialog.removeAttribute('open');
    cleanupDialog();
  };

  const cleanupDialog = () => {
    if (player) {
      player.pause();
      player.removeAttribute('src');
      player.removeAttribute('poster');
      player.load();
    }
    document.documentElement.classList.remove('video-open');
    const trigger = lastTrigger;
    lastTrigger = null;
    if (trigger instanceof HTMLElement) trigger.focus({ preventScroll: true });
  };

  document.querySelectorAll('[data-video-open]').forEach((trigger) => {
    trigger.addEventListener('click', (event) => {
      if (!(trigger instanceof HTMLElement) || !player) return;
      if (
        event instanceof MouseEvent &&
        (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)
      ) {
        return;
      }
      event.preventDefault();
      lastTrigger = trigger;
      if (title) title.textContent = trigger.dataset.videoTitle || '演示视频';
      if (meta) meta.textContent = trigger.dataset.videoMeta || '';
      if (fullLink) fullLink.href = trigger.dataset.videoFull || '#work';
      if (trigger.dataset.videoPoster) player.poster = trigger.dataset.videoPoster;
      player.src = trigger.dataset.videoSrc || '';

      if (typeof videoDialog.showModal === 'function') {
        if (!videoDialog.open) videoDialog.showModal();
      } else {
        videoDialog.setAttribute('open', '');
      }
      document.documentElement.classList.add('video-open');
      const promise = player.play();
      if (promise && typeof promise.catch === 'function') promise.catch(() => {});
    });
  });

  videoDialog.addEventListener('click', (event) => {
    if (event.target === videoDialog) closeDialog();
  });

  videoDialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeDialog();
  });

  videoDialog.addEventListener('close', cleanupDialog);

  if (closeButton) closeButton.addEventListener('click', closeDialog);
}

/* ---------- Inline project video (work detail) ---------- */
document.querySelectorAll('[data-inline-video]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (!(event instanceof MouseEvent)) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();

    const video = document.createElement('video');
    video.className = 'work-video-player';
    video.controls = true;
    video.autoplay = true;
    video.playsInline = true;
    video.preload = 'auto';
    if (link instanceof HTMLElement) {
      video.poster = link.dataset.poster || '';
      video.src = link.dataset.src || link.getAttribute('href') || '';
    }
    const label = link.getAttribute('aria-label');
    if (label) video.setAttribute('aria-label', label);

    link.replaceWith(video);
    video.focus({ preventScroll: true });
    const promise = video.play();
    if (promise && typeof promise.catch === 'function') promise.catch(() => {});
  });
});