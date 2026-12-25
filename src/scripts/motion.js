import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const html = document.documentElement;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

/* ---------- Speed control helpers ---------- */
const SPEED_RATES = [1, 1.25, 1.5, 2, 2.5];

function createSpeedRow(sourceRate) {
  const row = document.createElement('div');
  row.className = 'work-video-speed-row video-speed-row';

  const label = document.createElement('span');
  label.className = 'video-speed-label';
  label.textContent = '播放速度';

  const group = document.createElement('div');
  group.className = 'video-speed';
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', '播放速度');

  SPEED_RATES.forEach((rate, index) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.rate = String(rate);
    btn.setAttribute('aria-pressed', index === 0 ? 'true' : 'false');
    btn.textContent = `${rate}×`;
    group.appendChild(btn);
  });

  const note = document.createElement('span');
  note.className = 'video-speed-note';
  note.textContent = `片源 ${sourceRate || '1×'}`;

  row.append(label, group, note);
  return row;
}

function wireSpeedControl(bar, video) {
  const buttons = Array.from(bar.querySelectorAll('[data-rate]'));
  const setRate = (rate) => {
    const value = Number(rate) || 1;
    video.defaultPlaybackRate = value;
    video.playbackRate = value;
    if ('preservesPitch' in video) video.preservesPitch = true;
    buttons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.rate) === value));
    });
  };
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => setRate(btn.dataset.rate));
  });
  setRate(1);
  return { setRate };
}

/* ---------- Homepage project cover carousel ---------- */
const galleryRoot = document.querySelector('[data-gallery-root]');
if (galleryRoot) {
  const items = Array.from(galleryRoot.querySelectorAll('[data-hero-card]'));
  const states = items
    .map((item) => {
      const card = item.querySelector('.hero-card');
      const stage = item.querySelector('.hero-card-stage');
      const gallery = item.querySelector('[data-gallery]');
      const images = gallery ? Array.from(gallery.querySelectorAll('.hero-card-img')) : [];
      if (!card || !stage || !gallery || images.length < 2) return null;
      return {
        item,
        card,
        stage,
        gallery,
        images,
        dots: Array.from(stage.querySelectorAll('[data-gallery-dot]')),
        prev: stage.querySelector('[data-gallery-prev]'),
        next: stage.querySelector('[data-gallery-next]'),
        rich: card.querySelector('[data-card-rich]'),
        collapse: card.querySelector('[data-collapse-card]'),
        index: 0,
        timer: 0,
        hovered: false,
        focusWithin: false,
        inView: true,
        wheelAt: 0,
      };
    })
    .filter(Boolean);

  if (states.length) {
    const grid = galleryRoot.querySelector('[data-gallery-grid]');
    const toggle = galleryRoot.querySelector('[data-gallery-toggle]');
    const toggleLabel = toggle ? toggle.querySelector('[data-gallery-toggle-label]') : null;
    const perSlide = 4400;
    const manualHold = 6500;
    const wheelGap = 420;
    let globalPaused = false;
    let expandedState = null;

    const paint = (state, nextIndex) => {
      const total = state.images.length;
      state.index = (nextIndex + total) % total;
      state.images.forEach((img, i) => {
        const active = i === state.index;
        img.classList.toggle('is-active', active);
        img.alt = active ? img.dataset.alt || '' : '';
        img.setAttribute('aria-hidden', active ? 'false' : 'true');
      });
      state.dots.forEach((dot, i) => {
        const active = i === state.index;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-pressed', String(active));
      });
    };

    const clear = (state) => {
      if (state.timer) {
        window.clearTimeout(state.timer);
        state.timer = 0;
      }
    };

    const clearAll = () => states.forEach(clear);

    const schedule = (state, delay = perSlide) => {
      clear(state);
      if (
        reduce ||
        globalPaused ||
        expandedState ||
        state.hovered ||
        state.focusWithin ||
        !state.inView ||
        document.hidden
      ) {
        return;
      }
      state.timer = window.setTimeout(() => {
        paint(state, state.index + 1);
        schedule(state);
      }, delay);
    };

    const scheduleAll = (delay = perSlide) => {
      states.forEach((state) => schedule(state, delay));
    };

    const stepTo = (state, nextIndex, delay = manualHold) => {
      paint(state, nextIndex);
      schedule(state, delay);
    };

    const stepBy = (state, delta) => {
      stepTo(state, state.index + delta, manualHold);
    };

    const setExpandedUI = (state, on) => {
      state.item.classList.toggle('is-expanded', on);
      state.gallery.setAttribute('aria-expanded', String(on));
      if (state.rich) {
        state.rich.hidden = !on;
        if (on) state.rich.removeAttribute('aria-hidden');
        else state.rich.setAttribute('aria-hidden', 'true');
      }
      if (state.collapse) state.collapse.hidden = !on;
    };

    const collapseExpanded = (restoreFocus = false) => {
      if (!expandedState) return;
      const state = expandedState;
      expandedState = null;
      setExpandedUI(state, false);
      if (grid) grid.classList.remove('has-expanded');
      if (restoreFocus) state.gallery.focus({ preventScroll: true });
      scheduleAll();
    };

    const expandState = (state) => {
      if (expandedState === state) return;
      if (expandedState) {
        setExpandedUI(expandedState, false);
      }
      expandedState = state;
      clearAll();
      setExpandedUI(state, true);
      if (grid) grid.classList.add('has-expanded');

      window.requestAnimationFrame(() => {
        const rect = state.item.getBoundingClientRect();
        if (Math.abs(rect.top - 78) > 14) {
          const top = window.scrollY + rect.top - 78;
          window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
        }
      });
    };

    states.forEach((state) => {
      paint(state, 0);
      schedule(state, perSlide + states.indexOf(state) * 850);

      state.gallery.addEventListener('click', (event) => {
        if (
          event instanceof MouseEvent &&
          (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)
        ) {
          return;
        }
        event.preventDefault();
        if (expandedState === state) collapseExpanded();
        else expandState(state);
      });

      if (state.collapse) {
        state.collapse.addEventListener('click', () => collapseExpanded(true));
      }

      if (state.prev) {
        state.prev.addEventListener('click', (event) => {
          event.preventDefault();
          event.stopPropagation();
          stepBy(state, -1);
        });
      }
      if (state.next) {
        state.next.addEventListener('click', (event) => {
          event.preventDefault();
          event.stopPropagation();
          stepBy(state, 1);
        });
      }

      state.dots.forEach((dot, i) => {
        dot.addEventListener('click', (event) => {
          event.preventDefault();
          event.stopPropagation();
          stepTo(state, i, manualHold);
        });
      });

      state.stage.addEventListener(
        'wheel',
        (event) => {
          if (event.ctrlKey) return;
          const target = event.target instanceof Element ? event.target : null;
          if (target && target.closest('.hero-card-actions')) return;
          const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
          if (Math.abs(delta) < 4) return;
          const dir = delta > 0 ? 1 : -1;
          const next = state.index + dir;
          if (next < 0 || next >= state.images.length) return;
          event.preventDefault();
          const now = performance.now();
          if (now - state.wheelAt < wheelGap) return;
          state.wheelAt = now;
          stepTo(state, next, manualHold + 800);
        },
        { passive: false },
      );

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
        if (event.relatedTarget instanceof Node && state.card.contains(event.relatedTarget)) {
          return;
        }
        state.focusWithin = false;
        schedule(state);
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && expandedState) {
        event.preventDefault();
        const focusInside =
          document.activeElement instanceof Node && expandedState.item.contains(document.activeElement);
        collapseExpanded(focusInside);
      }
    });

    if ('IntersectionObserver' in window) {
      const itemObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const state = states.find((s) => s.item === entry.target);
            if (!state) return;
            if (entry.isIntersecting === state.inView) return;
            state.inView = entry.isIntersecting;
            if (state.inView) schedule(state);
            else clear(state);
          });
        },
        { threshold: 0.05 },
      );
      states.forEach((state) => itemObserver.observe(state.item));
    }

    document.addEventListener('visibilitychange', () => {
      states.forEach((state) => {
        if (document.hidden) clear(state);
        else schedule(state);
      });
    });

    galleryRoot.classList.add('has-gallery');

    if (toggle) {
      if (reduce) {
        toggle.hidden = true;
      } else {
        toggle.addEventListener('click', () => {
          globalPaused = !globalPaused;
          toggle.setAttribute('aria-pressed', String(globalPaused));
          toggle.setAttribute('aria-label', globalPaused ? '继续项目封面自动轮播' : '暂停项目封面自动轮播');
          if (toggleLabel) toggleLabel.textContent = globalPaused ? '继续轮播' : '暂停轮播';
          if (globalPaused) clearAll();
          else scheduleAll();
        });
      }
    }
  }
}

/* ---------- Video dialog (homepage & works page) ---------- */
const videoDialog = document.querySelector('[data-video-dialog]');
if (videoDialog) {
  const player = videoDialog.querySelector('[data-video-player]');
  const title = videoDialog.querySelector('[data-video-title]');
  const meta = videoDialog.querySelector('[data-video-meta]');
  const fullLink = videoDialog.querySelector('[data-video-full]');
  const closeButton = videoDialog.querySelector('[data-video-close]');
  const speedBar = videoDialog.querySelector('[data-video-speed]');
  const rateNote = videoDialog.querySelector('[data-video-rate-note]');
  const speed = speedBar && player ? wireSpeedControl(speedBar, player) : null;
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
      if (rateNote) rateNote.textContent = `片源 ${trigger.dataset.videoSourceRate || '1×'}`;
      if (speed) speed.setRate(1);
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

    const sourceRate =
      link instanceof HTMLElement ? link.dataset.videoSourceRate || '1×' : '1×';
    if (link instanceof HTMLElement) {
      video.poster = link.dataset.poster || '';
      video.src = link.dataset.src || link.getAttribute('href') || '';
    }
    const label = link.getAttribute('aria-label');
    if (label) video.setAttribute('aria-label', label);

    const wrap = document.createElement('div');
    wrap.className = 'work-video-wrap';
    const speedRow = createSpeedRow(sourceRate);
    wireSpeedControl(speedRow, video);
    wrap.append(video, speedRow);

    link.replaceWith(wrap);
    video.focus({ preventScroll: true });
    const promise = video.play();
    if (promise && typeof promise.catch === 'function') promise.catch(() => {});
  });
});