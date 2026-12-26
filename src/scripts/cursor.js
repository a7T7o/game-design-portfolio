/* =========================================================
   Cursor system · 绿色路径光带 + 亮格 + 元素取景框
   - 系统原生鼠标始终可见：本层只做装饰光效，绝不隐藏 OS 指针，
     所以无论浏览器/系统是否派发离开事件，鼠标都能正常移出窗口；
   - 鼠标划过的位置留下绿色光带和成片亮起的小格，短暂停留后
     延迟渐隐，区域恢复原来的底色；
   - 只有移动时才显现：指针停下后，光标周围光晕和轨迹一起淡出，
     静止时画布保持干净，不会一直有背景亮块；
   - 悬停卡片 / 链接 / 按钮时，取景框磁吸到元素并带标签；
   - 鼠标移出窗口 / 切标签页 / 打开弹窗时仅隐藏装饰层。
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

    // 光带/亮格寿命：先“停留”一小段，再缓缓淡回原色
    const TRAIL_LIFE = 1100;
    const TRAIL_HOLD = 300;
    const CELL_LIFE = 1250;
    const CELL_HOLD = 340;
    const GLOW_LIFE = 260;
    const TRAIL_MAX = 130;
    const CELL_SPACING = 36;
    const CELL_RADIUS = 62;

    let px = -200;
    let py = -200;
    let visible = false;
    let nativeMode = false;
    let scheduled = false;
    let trailRaf = 0;
    let dpr = 1;
    let trail = [];
    let cells = new Map();
    let lastMoveAt = 0;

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
      if (on) {
        hideCursor();
      } else {
        layer.classList.remove('is-hidden');
      }
    };

    const hideCursor = () => {
      visible = false;
      trail = [];
      cells.clear();
      if (trailRaf) {
        window.cancelAnimationFrame(trailRaf);
        trailRaf = 0;
      }
      layer.classList.add('is-hidden');
      frame.classList.remove('is-visible');
      clearCanvas();
    };

    const showCursor = () => {
      if (nativeMode || isNativeContext()) return;
      visible = true;
      layer.classList.remove('is-hidden');
    };

    const resizeCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      trail = [];
      cells.clear();
    };

    // 0→1 快速显现，停留 hold 毫秒，再缓慢衰减到 0
    const presence = (now, t, life, hold) => {
      const age = now - t;
      if (age < 0 || age >= life) return 0;
      if (age < 70) return age / 70;
      if (age <= hold) return 1;
      const k = (age - hold) / (life - hold);
      return Math.pow(1 - k, 1.75);
    };

    const stampCells = (x, y, now) => {
      const g0x = Math.floor((x - CELL_RADIUS) / CELL_SPACING);
      const g1x = Math.ceil((x + CELL_RADIUS) / CELL_SPACING);
      const g0y = Math.floor((y - CELL_RADIUS) / CELL_SPACING);
      const g1y = Math.ceil((y + CELL_RADIUS) / CELL_SPACING);
      const r2 = CELL_RADIUS * CELL_RADIUS;
      for (let gx = g0x; gx <= g1x; gx += 1) {
        for (let gy = g0y; gy <= g1y; gy += 1) {
          const cx = gx * CELL_SPACING;
          const cy = gy * CELL_SPACING;
          const d2 = (cx - x) * (cx - x) + (cy - y) * (cy - y);
          if (d2 > r2) continue;
          const key = `${gx},${gy}`;
          // 靠近指针的格子亮得更久一点
          const bonus = Math.round((1 - d2 / r2) * 170);
          cells.set(key, { gx, gy, t: now - bonus });
        }
      }
    };

    const drawTrail = (now) => {
      if (!ctx) return;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      if (!visible || nativeMode) return;

      const hasTrail = trail.length > 0;
      const hasCells = cells.size > 0;
      const glowLeft = now - lastMoveAt < GLOW_LIFE;
      if (!hasTrail && !hasCells && !glowLeft) return;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // 1) 成片亮起又消退的格点：划过一片区域时像底色被点亮
      if (hasCells) {
        ctx.lineCap = 'butt';
        for (const [key, cell] of cells) {
          const v = presence(now, cell.t, CELL_LIFE, CELL_HOLD);
          if (v <= 0.015) {
            cells.delete(key);
            continue;
          }
          const cx = cell.gx * CELL_SPACING;
          const cy = cell.gy * CELL_SPACING;
          const size = 5 + v * 2.5;
          // 柔和的方形底色
          ctx.fillStyle = `rgba(200, 238, 88, ${(0.05 * v).toFixed(4)})`;
          ctx.fillRect(cx - 14, cy - 14, 28, 28);
          // 小十字亮格
          ctx.strokeStyle = `rgba(200, 238, 88, ${(0.52 * v).toFixed(4)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(cx - size, cy + 0.5);
          ctx.lineTo(cx + size, cy + 0.5);
          ctx.moveTo(cx + 0.5, cy - size);
          ctx.lineTo(cx + 0.5, cy + size);
          ctx.stroke();
          if (v > 0.45) {
            ctx.fillStyle = `rgba(216, 250, 122, ${(0.26 * v).toFixed(4)})`;
            ctx.fillRect(cx - 1.5, cy - 1.5, 3, 3);
          }
        }
      }

      // 2) 沿鼠标路径的宽光带（外层柔光 + 内层亮芯），延迟渐隐
      if (hasTrail) {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = 1; i < trail.length; i += 1) {
          const a = trail[i - 1];
          const b = trail[i];
          if (now - b.t >= TRAIL_LIFE) continue;
          const v = presence(now, b.t, TRAIL_LIFE, TRAIL_HOLD);
          if (v <= 0.01) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const len = Math.hypot(dx, dy);
          if (len < 0.6) continue;

          ctx.strokeStyle = `rgba(200, 238, 88, ${(0.055 * v).toFixed(4)})`;
          ctx.lineWidth = 10 + 26 * v;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();

          ctx.strokeStyle = `rgba(216, 250, 122, ${(0.17 * v).toFixed(4)})`;
          ctx.lineWidth = 1.2 + 4.2 * v;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      // 3) 指针当前位置的柔光：停下后很快淡掉，静止时没有背景
      const idle = now - lastMoveAt;
      if (idle < GLOW_LIFE) {
        const e = 1 - idle / GLOW_LIFE;
        const radius = 44 + 18 * e;
        const g = ctx.createRadialGradient(px, py, 0, px, py, radius);
        g.addColorStop(0, `rgba(200, 238, 88, ${(0.16 * e).toFixed(4)})`);
        g.addColorStop(0.55, `rgba(200, 238, 88, ${(0.06 * e).toFixed(4)})`);
        g.addColorStop(1, 'rgba(200, 238, 88, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    const trailTick = (now) => {
      trailRaf = 0;
      if (!visible || nativeMode) return;
      const cutoff = now - TRAIL_LIFE;
      while (trail.length && trail[0].t < cutoff) trail.shift();
      drawTrail(now);
      const active =
        trail.length > 0 ||
        cells.size > 0 ||
        now - lastMoveAt < GLOW_LIFE;
      if (active) {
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
        const dist = Math.hypot(dx, dy);
        if (dist < 2.5 && now - last.t < 24) return;
        // 快速移动时在两点之间补齐采样，避免光带断成一段段
        const steps = Math.min(7, Math.floor(dist / 15));
        for (let i = 1; i < steps; i += 1) {
          const f = i / steps;
          const ix = last.x + dx * f;
          const iy = last.y + dy * f;
          trail.push({ x: ix, y: iy, t: now });
          stampCells(ix, iy, now);
        }
      }
      trail.push({ x: px, y: py, t: now });
      stampCells(px, py, now);
      while (trail.length > TRAIL_MAX) trail.shift();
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
      // At the very edge the pointer is leaving the page / over browser chrome.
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
      const now = performance.now();
      lastMoveAt = now;
      pushTrail(now);
      startTrail();
      schedule();
    };

    document.addEventListener('pointermove', movePoint, { passive: true });
    document.addEventListener('pointerdown', () => layer.classList.add('is-down'), { passive: true });
    document.addEventListener('pointerup', () => layer.classList.remove('is-down'), { passive: true });

    // Leaving the viewport (any edge), switching tabs/windows, or moving onto browser chrome
    // hides the decorative layer. Native cursor is never hidden, so it can always leave.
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
        cells.clear();
        clearCanvas();
        if (visible) {
          startTrail();
          schedule();
        }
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