import { useEffect } from 'react';

/**
 * Provides smooth discrete wheel-stepping transitions for the 3D Bookshelf zoom
 * and the Game Projects sticky 01 -> 04 chapter console.
 */
export function useWheelStepping(): void {
  useEffect(() => {
    let last = -Infinity;
    let sign = 0;

    const isBlocked = () =>
      Boolean(
        document.querySelector(
          '#bookDetail:not([hidden]),#gpDetail:not([hidden]),#aboutModal.is-open,.project-modal.active,#gpIntro.is-active'
        )
      );

    const step = (d: number, consume: () => void) => {
      if (
        !document.documentElement.classList.contains('eye-loaded') ||
        isBlocked() ||
        document.documentElement.classList.contains('gp-intro-lock')
      ) {
        return;
      }

      if (document.querySelector('#shelfSpreadBackdrop.is-open')) {
        consume();
        return;
      }

      const shelf = document.getElementById('projectShelf');
      const game = document.getElementById('gpCategory');
      const h = window.innerHeight;

      if (shelf) {
        const s = shelf.getBoundingClientRect();
        const travel = s.height - h;
        if (d > 0 && travel > 1 && s.top <= h * 0.17 && s.top > -travel * 0.32) {
          consume();
          document.getElementById('shelfFocusCue')?.click();
          return;
        }
        if (d < 0 && travel > 1 && s.top < -2 && s.top >= -travel * 0.5) {
          consume();
          window.scrollTo({
            top: Math.round(window.scrollY + s.top),
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
              ? 'instant'
              : 'smooth',
          });
          return;
        }
      }

      if (!game) return;
      const g = game.getBoundingClientRect();
      if (g.top > 2 || g.bottom < h - 2 || game.classList.contains('is-concealed')) return;

      const tabs = Array.from(game.querySelectorAll<HTMLButtonElement>('.gp-dock-item'));
      const i = tabs.findIndex((t) => t.classList.contains('is-active'));
      if (i < 0) return;

      if (tabs[i + d]) {
        consume();
        tabs[i + d].click();
      } else if (d > 0 && g.bottom > h + 2 && window.innerWidth > 990) {
        consume();
        window.scrollTo({
          top: Math.round(window.scrollY + g.bottom - h + Math.min(115, h * 0.14)),
          behavior: 'instant',
        });
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (
        e.defaultPrevented ||
        e.ctrlKey ||
        e.metaKey ||
        Math.abs(e.deltaX) > Math.abs(e.deltaY) ||
        !e.deltaY ||
        isBlocked()
      ) {
        return;
      }
      const t = performance.now();
      const d = Math.sign(e.deltaY);
      if (d === sign && t - last < 135) {
        last = t;
        e.preventDefault();
        return;
      }
      step(d, () => {
        last = t;
        sign = d;
        e.preventDefault();
      });
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      window.removeEventListener('wheel', onWheel);
    };
  }, []);
}
