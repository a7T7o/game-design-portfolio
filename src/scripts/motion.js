const html = document.documentElement;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Header state, scroll progress & subtle cover parallax ---------- */
const header = document.querySelector('[data-header]');
const progress = document.querySelector('[data-scroll-progress]');
const cover = document.querySelector('.work-cover');
const coverImg = cover ? cover.querySelector('img') : null;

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
    if (cover && coverImg && !reduce) {
      const rect = cover.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.bottom > -120 && rect.top < vh + 120) {
        const p = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)));
        const yPercent = -3 + p * 6;
        coverImg.style.transform = `translate3d(0, ${yPercent.toFixed(2)}%, 0) scale(1.06)`;
      }
    }
    ticking = false;
  });
}
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll, { passive: true });
onScroll();

if (!reduce) {
  try {
    html.classList.add('js-motion');
    const ease = 'cubic-bezier(0.16, 1, 0.3, 1)';

    /* Hero entrance (Web Animations API — no animation library payload) */
    document.querySelectorAll('[data-hero-item]').forEach((el, i) => {
      el.animate(
        [
          { opacity: 0, transform: 'translateY(14px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: 650, delay: i * 70, easing: ease, fill: 'both' },
      );
    });

    document.querySelectorAll('.hero-name .char').forEach((el, i) => {
      el.animate(
        [
          { opacity: 0, transform: 'translateY(108%)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: 850, delay: 50 + i * 60, easing: ease, fill: 'both' },
      );
    });

    document.querySelectorAll('[data-hero-card]').forEach((el, i) => {
      el.animate(
        [
          { opacity: 0, transform: 'translateY(22px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: 720, delay: 280 + i * 70, easing: ease, fill: 'both' },
      );
    });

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

    if (coverImg) coverImg.style.transform = 'translate3d(0, -3%, 0) scale(1.06)';
    window.__motionReady = true;
  } catch (error) {
    html.classList.remove('js-motion');
    console.warn('[motion] disabled:', error);
  }
} else {
  if (progress) progress.style.display = 'none';
}

/* ---------- Speed control helpers ---------- */
const SPEED_RATES = [0.5, 0.75, 1, 1.5, 2];

function rateNoteText(sourceRate) {
  return sourceRate === '2.5×'
    ? '成片已 2.5× 速剪 · 1× 直接播放'
    : '成片原速 · 1× 直接播放';
}

function createSpeedRow(sourceRate) {
  const row = document.createElement('div');
  row.className = 'work-video-speed-row video-speed-row';

  const main = document.createElement('div');
  main.className = 'video-speed-main';

  const label = document.createElement('span');
  label.className = 'video-speed-label';
  label.textContent = '播放速度';

  const group = document.createElement('div');
  group.className = 'video-speed';
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', '播放速度');

  SPEED_RATES.forEach((rate) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.rate = String(rate);
    btn.setAttribute('aria-pressed', rate === 1 ? 'true' : 'false');
    btn.textContent = `${rate}×`;
    group.appendChild(btn);
  });

  const note = document.createElement('span');
  note.className = 'video-speed-note';
  note.textContent = rateNoteText(sourceRate);

  main.append(label, group, note);
  row.append(main);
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

/* ---------- Shared video loading gate / fullscreen ---------- */
function createVideoLoadingLayer(shell) {
  const loading = document.createElement('div');
  loading.className = 'video-loading';
  loading.dataset.videoLoading = '';
  loading.setAttribute('role', 'status');
  loading.setAttribute('aria-live', 'polite');
  loading.innerHTML =
    '<div class="video-loading-card"><span class="video-loading-ring" aria-hidden="true"></span>' +
    '<p class="video-loading-title" data-video-loading-text>正在加载视频…</p>' +
    '<div class="video-loading-bar" data-video-progress-bar aria-hidden="true"><i data-video-progress></i></div>' +
    '<span class="video-loading-meta" data-video-progress-text>正在连接视频</span></div>';
  const buffering = document.createElement('div');
  buffering.className = 'video-buffering';
  buffering.dataset.videoBuffering = '';
  buffering.hidden = true;
  buffering.innerHTML =
    '<span class="video-loading-ring is-small" aria-hidden="true"></span><span>缓冲中…</span>';
  shell.append(loading, buffering);
  return {
    loading,
    loadingText: loading.querySelector('[data-video-loading-text]'),
    progress: loading.querySelector('[data-video-progress]'),
    progressText: loading.querySelector('[data-video-progress-text]'),
    buffering,
  };
}

function grabVideoLoadingLayer(dialog) {
  return {
    loading: dialog.querySelector('[data-video-loading]'),
    loadingText: dialog.querySelector('[data-video-loading-text]'),
    progress: dialog.querySelector('[data-video-progress]'),
    progressText: dialog.querySelector('[data-video-progress-text]'),
    buffering: dialog.querySelector('[data-video-buffering]'),
  };
}

function createVideoGate(video, shell, layer) {
  let ready = false;
  let token = 0;
  let current = null;
  let readyTimer = 0;

  const setProgress = (pct) => {
    if (!layer.progress || !layer.progressText) return;
    if (pct === null) {
      layer.progress.style.width = '34%';
      layer.progress.parentElement?.classList.add('is-indeterminate');
      layer.progressText.textContent = '正在连接视频…';
      return;
    }
    layer.progress.parentElement?.classList.remove('is-indeterminate');
    layer.progress.style.width = `${Math.max(4, pct)}%`;
    layer.progressText.textContent =
      pct >= 100 ? '已缓冲完成，准备播放' : `已缓冲 ${pct}%`;
  };

  const computePct = () => {
    const duration = video.duration;
    if (!Number.isFinite(duration) || duration <= 0) return null;
    let end = 0;
    for (let i = 0; i < video.buffered.length; i += 1) {
      end = Math.max(end, video.buffered.end(i));
    }
    if (!end) return 0;
    return Math.min(100, Math.round((end / duration) * 100));
  };

  const paintProgress = () => {
    if (!ready) setProgress(computePct());
  };

  const showLoading = (message = '正在加载视频…') => {
    if (!layer.loading) return;
    layer.loading.classList.remove('is-hidden', 'is-error');
    layer.loading.removeAttribute('hidden');
    if (layer.loadingText) layer.loadingText.textContent = message;
    if (layer.progressText) layer.progressText.textContent = '正在连接视频';
    if (layer.progress) layer.progress.style.width = '8%';
    layer.progress?.parentElement?.classList.remove('is-indeterminate');
    if (layer.buffering) layer.buffering.hidden = true;
    shell.classList.add('is-loading');
    video.controls = false;
  };

  const hideLoading = () => {
    if (!layer.loading) return;
    layer.loading.classList.add('is-hidden');
    shell.classList.remove('is-loading');
    video.controls = true;
    window.setTimeout(() => {
      if (ready) layer.loading.setAttribute('hidden', '');
    }, 200);
  };

  const fail = () => {
    ready = false;
    window.clearTimeout(readyTimer);
    if (!layer.loading) return;
    layer.loading.classList.remove('is-hidden');
    layer.loading.classList.add('is-error');
    layer.loading.removeAttribute('hidden');
    if (layer.loadingText) layer.loadingText.textContent = '视频加载失败';
    if (layer.progressText) layer.progressText.textContent = '点击这里重试';
    if (layer.buffering) layer.buffering.hidden = true;
    shell.classList.remove('is-loading');
    video.controls = false;
  };

  const load = (src, poster, onReady) => {
    token += 1;
    const myToken = token;
    current = { src, poster, onReady };
    ready = false;
    window.clearTimeout(readyTimer);
    video.pause();
    if (poster) video.poster = poster;
    else video.removeAttribute('poster');
    showLoading();
    video.removeAttribute('src');
    video.load();
    video.preload = 'auto';
    video.src = src;
    video.load();
    if (myToken !== token) return;
  };

  const retry = () => {
    if (!current) return;
    load(current.src, current.poster, current.onReady);
  };

  video.addEventListener('loadstart', () => {
    if (!video.getAttribute('src') || ready) return;
    paintProgress();
  });
  video.addEventListener('loadedmetadata', paintProgress);
  video.addEventListener('durationchange', paintProgress);
  video.addEventListener('progress', paintProgress);
  video.addEventListener('canplay', () => {
    if (ready || !video.getAttribute('src')) return;
    ready = true;
    layer.progress?.parentElement?.classList.remove('is-indeterminate');
    if (layer.progress) layer.progress.style.width = '100%';
    if (layer.progressText) layer.progressText.textContent = '加载完成';
    const myToken = token;
    const cb = current?.onReady;
    hideLoading();
    if (cb) cb();
    readyTimer = window.setTimeout(() => {
      if (myToken === token && ready) layer.loading?.setAttribute('hidden', '');
    }, 220);
  });
  video.addEventListener('playing', () => {
    if (layer.buffering) layer.buffering.hidden = true;
  });
  video.addEventListener('waiting', () => {
    if (ready && !video.paused && video.readyState < 3 && layer.buffering) {
      layer.buffering.hidden = false;
    }
  });
  video.addEventListener('stalled', () => {
    if (ready && !video.paused && video.readyState < 3 && layer.buffering) {
      layer.buffering.hidden = false;
    }
  });
  video.addEventListener('error', () => {
    if (video.getAttribute('src')) fail();
  });
  if (layer.loading) {
    layer.loading.addEventListener('click', (event) => {
      if (layer.loading.classList.contains('is-error')) {
        event.stopPropagation();
        retry();
      }
    });
  }

  const clear = () => {
    token += 1;
    ready = false;
    window.clearTimeout(readyTimer);
    current = null;
    if (layer.loading) layer.loading.classList.add('is-hidden');
    if (layer.buffering) layer.buffering.hidden = true;
    shell.classList.remove('is-loading');
  };

  return { load, clear, retry };
}

function wireFullscreenButton(button, target) {
  if (!button || !target) return;
  const getFs = () => document.fullscreenElement || document.webkitFullscreenElement || null;
  const video = target.querySelector('video');
  const sync = () => {
    const active = getFs() === target || (video && getFs() === video);
    button.classList.toggle('is-active', Boolean(active));
    if (button.classList.contains('video-dialog-tool')) {
      const label = active ? '退出全屏' : '全屏播放';
      button.setAttribute('aria-label', label);
      button.setAttribute('title', label);
    } else {
      button.textContent = active ? '退出全屏' : '全屏';
    }
  };
  button.addEventListener('click', (event) => {
    event.preventDefault();
    if (getFs()) {
      if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      return;
    }
    const req = target.requestFullscreen || target.webkitRequestFullscreen;
    if (req) {
      const result = target.requestFullscreen ? target.requestFullscreen() : target.webkitRequestFullscreen();
      if (result && typeof result.catch === 'function') {
        result.catch(() => {
          if (video && video.webkitEnterFullscreen) video.webkitEnterFullscreen();
        });
      }
    } else if (video && video.webkitEnterFullscreen) {
      video.webkitEnterFullscreen();
    }
  });
  document.addEventListener('fullscreenchange', sync);
  document.addEventListener('webkitfullscreenchange', sync);
  sync();
}

/* ---------- Homepage project cover carousel ---------- */
const galleryRoot = document.querySelector('[data-gallery-root]');
if (galleryRoot) {
  const CARD_SIZES = '(max-width: 767px) calc(100vw - 40px), (max-width: 1100px) 46vw, 330px';
  const EXPANDED_SIZES = '(max-width: 1400px) calc(100vw - 40px), 1320px';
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
        warmed: false,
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

    const ensureImage = (img) => {
      if (!img || !img.dataset.src) return;
      if (img.dataset.srcset) img.srcset = img.dataset.srcset;
      img.src = img.dataset.src;
      delete img.dataset.src;
      delete img.dataset.srcset;
    };

    const preloadNeighbors = (state) => {
      const total = state.images.length;
      const next = state.images[(state.index + 1) % total];
      if (next) ensureImage(next);
    };

    const warmExpanded = (state) => {
      if (state.warmed) return;
      state.warmed = true;
      const img = state.images[state.index];
      if (!img) return;
      const pre = new Image();
      pre.sizes = EXPANDED_SIZES;
      const set = img.dataset.srcset || img.srcset;
      if (set) pre.srcset = set;
      pre.src = img.dataset.src || img.src;
    };

    const setImageSizes = (state, expanded) => {
      state.images.forEach((img) => {
        img.sizes = expanded ? EXPANDED_SIZES : img.dataset.sizesCard || CARD_SIZES;
      });
    };

    const paint = (state, nextIndex) => {
      const total = state.images.length;
      state.index = (nextIndex + total) % total;
      state.images.forEach((img, i) => {
        const active = i === state.index;
        if (active) ensureImage(img);
        img.classList.toggle('is-active', active);
        img.alt = active ? img.dataset.alt || '' : '';
        img.setAttribute('aria-hidden', active ? 'false' : 'true');
      });
      state.dots.forEach((dot, i) => {
        const active = i === state.index;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-pressed', String(active));
      });
      window.setTimeout(() => preloadNeighbors(state), 260);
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
      if (on) ensureImage(state.images[state.index]);
      setImageSizes(state, on);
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
        window.setTimeout(() => {
          if (state.hovered) warmExpanded(state);
        }, 180);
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

    // After first paint, quietly warm each card's next slide so the first rotation never waits.
    const warmSlides = () => {
      states.forEach((state) => {
        if (state.inView) preloadNeighbors(state);
      });
    };
    if ('requestIdleCallback' in window) window.requestIdleCallback(warmSlides, { timeout: 2400 });
    else window.setTimeout(warmSlides, 1100);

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
  const shell = videoDialog.querySelector('[data-video-shell]') || videoDialog.querySelector('.video-dialog-frame');
  const title = videoDialog.querySelector('[data-video-title]');
  const meta = videoDialog.querySelector('[data-video-meta]');
  const fullLink = videoDialog.querySelector('[data-video-full]');
  const closeButton = videoDialog.querySelector('[data-video-close]');
  const speedBar = videoDialog.querySelector('[data-video-speed]');
  const rateNote = videoDialog.querySelector('[data-video-rate-note]');
  const external = videoDialog.querySelector('[data-video-external]');
  const externalLabel = videoDialog.querySelector('[data-video-external-label]');
  const fullscreenButton = videoDialog.querySelector('[data-video-fullscreen]');
  const speed = speedBar && player ? wireSpeedControl(speedBar, player) : null;
  const loadingLayer = grabVideoLoadingLayer(videoDialog);
  const gate =
    player && shell && loadingLayer.loading ? createVideoGate(player, shell, loadingLayer) : null;
  if (fullscreenButton && shell) wireFullscreenButton(fullscreenButton, shell);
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
    gate?.clear();
    if (player) {
      player.pause();
      player.removeAttribute('src');
      player.removeAttribute('poster');
      player.controls = true;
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
      const sourceRate = trigger.dataset.videoSourceRate || '1×';
      if (title) title.textContent = trigger.dataset.videoTitle || '演示视频';
      if (meta) meta.textContent = trigger.dataset.videoMeta || '';
      if (fullLink) fullLink.href = trigger.dataset.videoFull || '#work';
      if (rateNote) rateNote.textContent = rateNoteText(sourceRate);
      if (speed) speed.setRate(1);
      if (external) {
        const ext = trigger.dataset.videoExternal || '';
        if (ext) {
          external.href = ext;
          external.hidden = false;
          if (externalLabel) {
            externalLabel.textContent = trigger.dataset.videoExternalLabel || '在 B 站观看';
          }
        } else {
          external.hidden = true;
          external.removeAttribute('href');
        }
      }

      if (typeof videoDialog.showModal === 'function') {
        if (!videoDialog.open) videoDialog.showModal();
      } else {
        videoDialog.setAttribute('open', '');
      }
      document.documentElement.classList.add('video-open');

      const src = trigger.dataset.videoSrc || '';
      const poster = trigger.dataset.videoPoster || '';
      if (gate) {
        gate.load(src, poster, () => {
          const promise = player.play();
          if (promise && typeof promise.catch === 'function') promise.catch(() => {});
        });
        const queued = player.play();
        if (queued && typeof queued.catch === 'function') queued.catch(() => {});
      }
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

    const src = link.dataset.src || link.getAttribute('href') || '';
    const poster = link.dataset.poster || '';
    const sourceRate = link.dataset.videoSourceRate || '1×';
    const label = link.getAttribute('aria-label');

    const wrap = document.createElement('div');
    wrap.className = 'work-video-wrap';

    const shell = document.createElement('div');
    shell.className = 'work-video-shell';

    const video = document.createElement('video');
    video.className = 'work-video-player';
    video.controls = false;
    video.playsInline = true;
    video.preload = 'none';
    if (label) video.setAttribute('aria-label', label);

    shell.append(video);
    const layer = createVideoLoadingLayer(shell);
    const gate = createVideoGate(video, shell, layer);

    const speedRow = createSpeedRow(sourceRate);
    const speed = wireSpeedControl(speedRow, video);
    const fsBtn = document.createElement('button');
    fsBtn.type = 'button';
    fsBtn.className = 'video-fs-inline';
    fsBtn.dataset.videoFullscreen = 'inline';
    fsBtn.textContent = '全屏';
    fsBtn.setAttribute('aria-label', '全屏播放');
    wireFullscreenButton(fsBtn, shell);
    speedRow.append(fsBtn);

    const qualityNote = document.createElement('p');
    qualityNote.className = 'video-quality-note work-video-quality';
    qualityNote.textContent = 'GitHub 网页版为了加载速度做了压缩，画质低于本地原片。';

    wrap.append(shell, speedRow, qualityNote);
    link.replaceWith(wrap);

    gate.load(src, poster, () => {
      video.focus({ preventScroll: true });
      const promise = video.play();
      if (promise && typeof promise.catch === 'function') promise.catch(() => {});
    });
    const queued = video.play();
    if (queued && typeof queued.catch === 'function') queued.catch(() => {});
  });
});