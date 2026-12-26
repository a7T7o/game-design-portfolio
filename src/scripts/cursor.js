/* =========================================================
   Cursor system · 绿色技术感取景框
   - 中心是四角准星，随鼠标即时移动
   - 周围一层淡网格
   - 悬停到卡片 / 链接 / 按钮时，框磁吸到整个元素上并带标签
   - 进入视频弹窗、全屏、表单时恢复系统原生鼠标
   ========================================================= */

const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (finePointer.matches && !reducedMotion.matches) {
  const layer = document.querySelector('[data-cursor-layer]');
  const grid = document.querySelector('[data-cursor-grid]');
  const frame = document.querySelector('[data-cursor-frame]');
  const reticle = document.querySelector('[data-cursor-reticle]');
  const label = document.querySelector('[data-cursor-label]');

  if (layer && grid instanceof HTMLCanvasElement && frame && reticle && label) {
    const html = document.documentElement;
    const ctx = grid.getContext('2d');

    let px = -200;
    let py = -200;
    let visible = false;
    let nativeMode = false;
    let currentTarget = null;
    let currentLabel = '';
    let scheduled = false;
    let lastDrawnX = -999;
    let lastDrawnY = -999;
    let dpr = 1;

    const isNativeContext = () => {
      if (html.classList.contains('video-open')) return true;
      if (document.fullscreenElement || document.webkitFullscreenElement) return true;
      return false;
    };

    const setNative = (on) => {
      if (nativeMode === on) return;
      nativeMode = on;
      html.classList.toggle('cursor-native', on);
      if (on) {
        layer.classList.add('is-hidden');
        frame.classList.remove('is-visible');
        html.classList.remove('has-cursor');
      } else {
        layer.classList.remove('is-hidden');
        html.classList.add('has-cursor');
      }
    };

    const resizeGrid = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      grid.width = Math.round(window.innerWidth * dpr);
      grid.height = Math.round(window.innerHeight * dpr);
      grid.style.width = `${window.innerWidth}px`;
      grid.style.height = `${window.innerHeight}px`;
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lastDrawnX = -999;
      lastDrawnY = -999;
    };

    const drawGrid = () => {
      if (!ctx) return;
      if (Math.abs(px - lastDrawnX) < 1 && Math.abs(py - lastDrawnY) < 1) return;
      lastDrawnX = px;
      lastDrawnY = py;

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      if (!visible || nativeMode || px < 0 || py < 0) return;

      const spacing = 22;
      const reach = 5;
      ctx.save();
      ctx.translate(Math.round(px) + 0.5, Math.round(py) + 0.5);

      // 网格线：离中心越远越淡
      for (let i = -reach; i <= reach; i += 1) {
        if (i === 0) continue;
        const dist = Math.abs(i) / reach;
        const alpha = 0.16 * (1 - dist * 0.78);
        ctx.strokeStyle = `rgba(200, 238, 88, ${alpha})`;
        ctx.lineWidth = 0.75;

        ctx.beginPath();
        ctx.moveTo(i * spacing, -spacing * 3.4);
        ctx.lineTo(i * spacing, spacing * 3.4);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-spacing * 3.4, i * spacing);
        ctx.lineTo(spacing * 3.4, i * spacing);
        ctx.stroke();
      }

      // 中心十字
      ctx.strokeStyle = 'rgba(200, 238, 88, 0.48)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(-4, 0);
      ctx.moveTo(4, 0);
      ctx.lineTo(10, 0);
      ctx.moveTo(0, -10);
      ctx.lineTo(0, -4);
      ctx.moveTo(0, 4);
      ctx.lineTo(0, 10);
      ctx.stroke();
      ctx.restore();
    };

    const isVisibleRect = (rect) => {
      return (
        rect.width > 0 &&
        rect.height > 0 &&
        rect.bottom > 0 &&
        rect.right > 0 &&
        rect.top < window.innerHeight &&
        rect.left < window.innerWidth
      );
    };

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

      // 卡片里的可操作小按钮优先
      const mini = under.closest('.card-action, .gallery-arrow, .hero-dot, [data-collapse-card], .hero-card-dots');
      if (mini) {
        return { el: mini, label: '', pad: 2, big: false };
      }

      // 项目卡整体取景，带“01 / 循声者”标签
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

      // 显式声明标签的元素
      const explicit = under.closest('[data-cursor-label]');
      if (explicit) {
        return {
          el: explicit,
          label: explicit.getAttribute('data-cursor-label') || '',
          pad: explicit.matches('.work-entry, .topic-card, .contact-card') ? 5 : 3,
          big: explicit.matches('.work-entry, .topic-card, .contact-card'),
        };
      }

      // 左侧章节目录
      const toc = under.closest('.toc-link');
      if (toc) {
        return {
          el: toc,
          label: `章节 / ${toc.getAttribute('data-title') || textOf(toc)}`,
          pad: 4,
          big: false,
        };
      }

      // 顶部页签
      const nav = under.closest('.primary-nav a, .nav-link, .mobile-panel a');
      if (nav) {
        return {
          el: nav,
          label: `页面 / ${nav.textContent.replace(/\s+/g, ' ').trim()}`,
          pad: 4,
          big: false,
        };
      }

      // 其余可交互元素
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
      currentTarget = hit?.el || null;
      currentLabel = hit?.label || '';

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
      frame.classList.toggle('is-visible', true);
      frame.classList.remove('is-label-inside');

      if (currentLabel) {
        label.textContent = currentLabel;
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
        drawGrid();
      });
    };

    document.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType && event.pointerType !== 'mouse') return;
        px = event.clientX;
        py = event.clientY;
        const targetNative = isNativeContext();
        if (!visible) {
          visible = true;
          layer.classList.remove('is-hidden');
          if (!targetNative) html.classList.add('has-cursor');
        }
        if (targetNative) {
          setNative(true);
          return;
        }
        if (nativeMode) setNative(false);
        schedule();
      },
      { passive: true },
    );

    document.addEventListener('pointerleave', () => {
      visible = false;
      layer.classList.add('is-hidden');
      frame.classList.remove('is-visible');
      html.classList.remove('has-cursor');
    });

    document.addEventListener('pointerenter', (event) => {
      if (event.pointerType && event.pointerType !== 'mouse') return;
      if (nativeMode) return;
      visible = true;
      layer.classList.remove('is-hidden');
      html.classList.add('has-cursor');
      schedule();
    });

    document.addEventListener(
      'pointerdown',
      (event) => {
        if (event.pointerType && event.pointerType !== 'mouse') return;
        layer.classList.add('is-down');
      },
      { passive: true },
    );
    document.addEventListener(
      'pointerup',
      () => {
        layer.classList.remove('is-down');
      },
      { passive: true },
    );

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', () => {
      resizeGrid();
      schedule();
    });

    document.addEventListener('fullscreenchange', () => {
      if (isNativeContext()) setNative(true);
      else schedule();
    });
    document.addEventListener('webkitfullscreenchange', () => {
      if (isNativeContext()) setNative(true);
      else schedule();
    });

    const classObserver = new MutationObserver(() => {
      if (html.classList.contains('video-open')) {
        setNative(true);
      } else if (nativeMode) {
        setNative(false);
        schedule();
      }
    });
    classObserver.observe(html, { attributes: true, attributeFilter: ['class'] });

    resizeGrid();
    layer.classList.add('is-hidden');
  }
}