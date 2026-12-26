/* =========================================================
   Cursor system · 绿色光轨 + 元素取景框
   - 准星即时跟随，鼠标划过的位置留下渐隐的绿色光带与亮起的小格
   - 悬停到卡片 / 链接 / 按钮时，取景框磁吸到整个元素并带标签
   - 鼠标移出窗口 / 切走标签页 / 进入视频弹窗、全屏、表单时
     立即隐藏自绘层并恢复系统原生鼠标，不会把指针困在页面里
   ========================================================= */

const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (finePointer.matches && !reducedMotion.matches) {
  const layer = document.querySelector('[data-cursor-layer]');
  const canvas = document.querySelector('[data-cursor-grid]');
  const frame = document.querySelector('[data-cursor-frame]');
  const reticle = document.querySelector('[data-cursor-reticle]');
  const label = document.querySelector('[data-cursor-label]');

  if (layer && canvas instanceof HTMLCanvasElement && frame && reticle && label) {
    const html = document.documentElement;
    const ctx = canvas.getContext('2d');
    const TRAIL_LIFE = 340;
    const TRAIL_MAX = 26;

    let px = -200;
    let py = -200;
    let visible = false;
    let nativeMode = false;
    let scheduled = false;
    let trailRaf = 0;
    let lastDrawnX = -999;
    let lastDrawnY = -999;
    let dpr = 1;
    let trail = [];

    const isNativeContext = () => {
      if (html.classList.contains('video-open')) return true;
      if (document.fullscreenElement || document.webkitFullscreenElement) return true;
      return false;
    };

    const clearCanvas = () => {
      if (ctx) ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    };

    const setNative = (on) => {
      if (nativeMode === on) return;
      nativeMode = on;
      html.classList.toggle('cursor-native', on);
      if (on) {
        hideCursor();
      } else {
        layer.classList.remove('is-hidden');
        html.classList.add('has-cursor');
      }
    };

    const hideCursor = () => {
      visible = false;
      trail = [];
      if (trailRaf) {
        window.cancelAnimationFrame(trailRaf);
        trailRaf = 0;
      }
      layer.classList.add('is-hidden');
      frame.classList.remove('is-visible');
      html.classList.remove('has-cursor');
      clearCanvas();
    };

    const showCursor = () => {
      if (nativeMode || isNativeContext()) return;
      visible = true;
      layer.classList.remove('is-hidden');
      html.classList.add('has-cursor');
    };

    const resizeCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lastDrawnX = -999;
      lastDrawnY = -999;
    };

    const drawTrail = (now) => {
      if (!ctx) return;
      const cutoff = now - TRAIL_LIFE;
      while (trail.length && trail[0].t < cutoff) trail.shift();

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      if (!visible || nativeMode || !trail.length) return;

      const pts = trail;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // 1) Soft light wash + thinner bright core along the recent path
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 1; i < pts.length; i += 1) {
        const a = pts[i - 1];
        const b = pts[i];
        const age = Math.max(0, 1 - (now - b.t) / TRAIL_LIFE);
        if (age <= 0.01) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        if (Math.abs(dx) + Math.abs(dy) < 0.5) continue;

        ctx.strokeStyle = `rgba(200, 238, 88, ${(0.085 * age).toFixed(4)})`;
        ctx.lineWidth = 3 + 24 * age;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        ctx.strokeStyle = `rgba(216, 250, 122, ${(0.3 * age * age).toFixed(4)})`;
        ctx.lineWidth = 0.7 + 3.6 * age;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      // 2) Lattice cells light up where the pointer has passed, then fade out
      const spacing = 42;
      const radius = 96;
      const r2 = radius * radius;
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      for (const p of pts) {
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
      }
      const gx0 = Math.floor((minX - radius) / spacing) * spacing;
      const gx1 = Math.ceil((maxX + radius) / spacing) * spacing;
      const gy0 = Math.floor((minY - radius) / spacing) * spacing;
      const gy1 = Math.ceil((maxY + radius) / spacing) * spacing;

      for (let gx = gx0; gx <= gx1; gx += spacing) {
        for (let gy = gy0; gy <= gy1; gy += spacing) {
          let best = 0;
          for (let i = 0; i < pts.length; i += 1) {
            const p = pts[i];
            const age = 1 - (now - p.t) / TRAIL_LIFE;
            if (age <= 0.02) continue;
            const dx = gx - p.x;
            const dy = gy - p.y;
            const d2 = dx * dx + dy * dy;
            if (d2 > r2) continue;
            const fall = 1 - d2 / r2;
            const v = age * age * fall * fall;
            if (v > best) best = v;
          }
          if (best < 0.055) continue;
          const alpha = Math.min(0.72, best * 0.9);
          const arm = 2.4 + best * 2.4;
          ctx.strokeStyle = `rgba(200, 238, 88, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(gx - arm, gy + 0.5);
          ctx.lineTo(gx + arm, gy + 0.5);
          ctx.moveTo(gx + 0.5, gy - arm);
          ctx.lineTo(gx + 0.5, gy + arm);
          ctx.stroke();
          if (best > 0.3) {
            ctx.fillStyle = `rgba(200, 238, 88, ${(best * 0.22).toFixed(3)})`;
            ctx.fillRect(gx - 1.5, gy - 1.5, 3, 3);
          }
        }
      }
      ctx.restore();
    };

    const trailTick = (now) => {
      trailRaf = 0;
      if (!visible || nativeMode) return;
      drawTrail(now);
      if (trail.length && now - trail[0].t < TRAIL_LIFE) {
        trailRaf = window.requestAnimationFrame(trailTick);
      } else {
        clearCanvas();
      }
    };

    const startTrail = () => {
      if (!trailRaf) trailRaf = window.requestAnimationFrame(trailTick);
    };

    const pushTrail = (now) => {
      const last = trail[trail.length - 1];
      if (last) {
        const dx = px - last.x;
        const dy = py - last.y;
        if (dx * dx + dy * dy < 9 && now - last.t < 36) return;
      }
      trail.push({ x: px, y: py, t: now });
      if (trail.length > TRAIL_MAX) trail.shift();
    };

    const isVisibleRect = (rect) =>
      rect.width > 0 &&
      rect.height > 0 &&
      rect.bottom > 0 &&
      rect.right > 0 &&
      rect.top < window.innerHeight &&
      rect.left < window.innerWidth;

    const textOf = (el) => {
      const raw =
        el.getAttribute('data-cursor-label') ||
        el.getAttribute('aria-label') ||
        el.textContent ||
        '';
      return raw.replace(/\s+/g, ' ').trim();
    };

    const findTarget = (under) => {
      if (!(under instanceof Element)) return null;
      if (under.closest('dialog[open], input, textarea, select, [contenteditable="true"]')) {
        return null;
      }

      const mini = under.closest('.card-action, .gallery-arrow, .hero-dot, [data-collapse-card], .hero-card-dots, .gp-filter-btn');
      if (mini) {
        return { el: mini, label: '', pad: 3, big: false };
      }

      const card = under.closest('[data-hero-card]');
      if (card) {
        const index = card.querySelector('.hero-card-index')?.textContent?.trim() || '';
        const name = card.querySelector('.hero-card-title')?.firstChild?.textContent?.trim() || '';
        return {
          el: card.querySelector('.hero-card') || card,
          label: index && name ? `${index} / ${name}` : name || index,
          pad: 5,
          big: true,
        };
      }

      const explicit = under.closest('[data-cursor-label]');
      if (explicit) {
        return {
          el: explicit,
          label: explicit.getAttribute('data-cursor-label') || '',
          pad: explicit.matches('.work-entry, .topic-card, .contact-card') ? 5 : 3,
          big: explicit.matches('.work-entry, .topic-card, .contact-card'),
        };
      }

      const toc = under.closest('.toc-link');
      if (toc) {
        return {
          el: toc,
          label: `章节 / ${toc.getAttribute('data-title') || textOf(toc)}`,
          pad: 5,
          big: false,
        };
      }

      const nav = under.closest('.primary-nav a, .nav-link, .mobile-panel a');
      if (nav) {
        return {
          el: nav,
          label: `页面 / ${nav.textContent.replace(/\s+/g, ' ').trim()}`,
          pad: 4,
          big: false,
        };
      }

      const action = under.closest('a, button, summary, [role="button"]');
      if (action) {
        const txt = textOf(action).slice(0, 22);
        const big = action.matches(
          '.work-entry, .work-entry-media, .topic-card, .work-video-poster, .contact-card, .hero-card-body-main, .work-card',
        );
        return {
          el: action,
          label: big ? txt : txt ? `点击 / ${txt}` : '',
          pad: big ? 4 : 3,
          big,
        };
      }

      return null;
    };

    const updateFrame = () => {
      let under = null;
      try {
        under = document.elementFromPoint(px, py);
      } catch {
        under = null;
      }
      const hit = findTarget(under);
      if (!hit || !(hit.el instanceof Element)) {
        frame.classList.remove('is-visible');
        frame.setAttribute('aria-hidden', 'true');
        return;
      }

      const rect = hit.el.getBoundingClientRect();
      if (!isVisibleRect(rect)) {
        frame.classList.remove('is-visible');
        return;
      }

      const pad = hit.pad;
      const left = Math.max(0, rect.left - pad);
      const top = Math.max(0, rect.top - pad);
      const width = Math.min(window.innerWidth - left, rect.width + pad * 2);
      const height = Math.min(window.innerHeight - top, rect.height + pad * 2);

      frame.style.width = `${Math.round(width)}px`;
      frame.style.height = `${Math.round(height)}px`;
      frame.style.transform = `translate3d(${Math.round(left)}px, ${Math.round(top)}px, 0)`;
      frame.classList.toggle('is-big', Boolean(hit.big));
      frame.classList.add('is-visible');
      frame.classList.remove('is-label-inside');

      if (hit.label) {
        label.textContent = hit.label;
        label.hidden = false;
        if (top < 34) frame.classList.add('is-label-inside');
      } else {
        label.textContent = '';
        label.hidden = true;
      }
    };

    const updateReticle = () => {
      reticle.style.transform = `translate3d(${px}px, ${py}px, 0)`;
    };

    const schedule = () => {
      if (scheduled) return;
      scheduled = true;
      window.requestAnimationFrame(() => {
        scheduled = false;
        if (!visible) return;
        if (isNativeContext()) {
          setNative(true);
          return;
        }
        if (nativeMode) setNative(false);
        updateReticle();
        updateFrame();
      });
    };

    const movePoint = (event) => {
      if (event.pointerType && event.pointerType !== 'mouse') return;
      px = event.clientX;
      py = event.clientY;
      // Coordinates at the very edge mean the pointer is leaving the page / over browser chrome.
      if (px <= 0 || py <= 0 || px >= window.innerWidth - 1 || py >= window.innerHeight - 1) {
        hideCursor();
        return;
      }
      if (isNativeContext()) {
        setNative(true);
        return;
      }
      if (nativeMode) setNative(false);
      if (!visible) showCursor();
      pushTrail(performance.now());
      startTrail();
      schedule();
    };

    document.addEventListener('pointermove', movePoint, { passive: true });
    document.addEventListener('pointerdown', () => layer.classList.add('is-down'), { passive: true });
    document.addEventListener('pointerup', () => layer.classList.remove('is-down'), { passive: true });

    // Leaving the viewport (any edge), switching tabs/windows, or moving onto browser chrome
    // must always give the OS cursor back.
    document.documentElement.addEventListener('pointerleave', hideCursor);
    document.documentElement.addEventListener('mouseleave', hideCursor);
    document.addEventListener(
      'mouseout',
      (event) => {
        if (!event.relatedTarget) hideCursor();
      },
      { passive: true },
    );
    window.addEventListener('blur', hideCursor);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) hideCursor();
    });

    window.addEventListener(
      'scroll',
      () => {
        trail = [];
        lastDrawnX = -999;
        lastDrawnY = -999;
        if (visible) schedule();
      },
      { passive: true },
    );
    window.addEventListener('resize', () => {
      resizeCanvas();
      if (visible) schedule();
    });

    const onFullscreenChange = () => {
      if (isNativeContext()) setNative(true);
      else schedule();
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('webkitfullscreenchange', onFullscreenChange);

    const classObserver = new MutationObserver(() => {
      if (html.classList.contains('video-open')) {
        setNative(true);
      } else if (nativeMode) {
        setNative(false);
        schedule();
      }
    });
    classObserver.observe(html, { attributes: true, attributeFilter: ['class'] });

    resizeCanvas();
    layer.classList.add('is-hidden');
  }
}