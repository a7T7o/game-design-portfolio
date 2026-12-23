import gsap from 'gsap';

const html = document.documentElement;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!reduce) {
  try {
    html.classList.add('js-motion');

    const heroItems = Array.from(document.querySelectorAll('[data-hero-item]'));
    if (heroItems.length) {
      gsap.fromTo(
        heroItems,
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.07 },
      );
    }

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
  } catch {
    html.classList.remove('js-motion');
  }
}

/* 作品索引：桌面端 hover / focus 切换右侧真实截图预览（与位移动效无关） */
const host = document.querySelector('[data-preview-host]');
if (host) {
  const rows = Array.from(host.querySelectorAll('.project-row'));
  const setActive = (index) => {
    host.setAttribute('data-preview', String(index));
    rows.forEach((row, i) => row.classList.toggle('is-active', i === index));
  };
  rows.forEach((row, i) => {
    row.addEventListener('mouseenter', () => setActive(i));
    row.addEventListener('focus', () => setActive(i));
  });
  setActive(0);
}