import { useEffect, type RefObject } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ASSETS } from '../data/mediaPaths';
import type { PortfolioSectionKey } from '../types/portfolio';

export interface IslandFrameWindow extends Window {
  ready?: boolean;
  siteHover?: number;
  atlasSleeping?: boolean;
  atlasReturn?: () => void;
  resumeAtlas?: () => void;
}

declare global {
  interface Window {
    portfolioGo?: (key: PortfolioSectionKey) => void;
  }
}

const SECTION_SELECTORS: Record<PortfolioSectionKey, string> = {
  about: '.about-section',
  shelf: '#projectShelf',
  game: '#gpCategory',
  installation: '.installation-category',
  gallery: '.gallery-container',
  contact: '.contact-section',
  manifesto: '.philosophy-section',
};

interface IslandHeroProps {
  iframeRef: RefObject<HTMLIFrameElement | null>;
}

export function IslandHero({ iframeRef }: IslandHeroProps) {
  useEffect(() => {
    const frame = iframeRef.current;
    if (!frame) return;

    const seek = (y: number) => {
      window.scrollTo({ top: Math.max(0, y), behavior: 'instant' });
      ScrollTrigger.update();
    };

    window.portfolioGo = (key: PortfolioSectionKey) => {
      const selector = SECTION_SELECTORS[key] ?? 'body';
      const node = document.querySelector(selector);
      if (!node) return;
      const box = node.getBoundingClientRect();
      let y = box.top + window.scrollY;
      if (key === 'gallery') y += (box.height - window.innerHeight) / 2;
      if (key === 'about' && box.height < window.innerHeight) {
        y -= (window.innerHeight - box.height) / 2;
      }
      window.focus();
      seek(y);
      frame.blur();
    };

    const syncDockAndIsland = () => {
      const dock = document.querySelector<HTMLElement>('.gp-dock');
      if (dock) {
        const dockBox = dock.getBoundingClientRect();
        if (dockBox.height) {
          document.documentElement.style.setProperty('--game-dock', `${dockBox.height}px`);
        }
      }
      const iv = frame.contentWindow as IslandFrameWindow | null;
      if (iv) {
        iv.atlasSleeping = window.scrollY >= window.innerHeight - 1;
        if (!iv.atlasSleeping) iv.resumeAtlas?.();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const iv = frame.contentWindow as IslandFrameWindow | null;
      const dir = frame.contentDocument?.querySelector<HTMLElement>('#directory');
      if (
        window.scrollY <= 0.4 &&
        e.target === document.body &&
        ['PageDown', 'ArrowDown', ' '].includes(e.key) &&
        iv?.ready &&
        Number(dir?.style.opacity ?? 0) < 0.99
      ) {
        e.preventDefault();
        iv.atlasReturn?.();
      }
    };

    window.addEventListener('scroll', syncDockAndIsland, { passive: true });
    window.addEventListener('resize', syncDockAndIsland);
    window.addEventListener('keydown', onKeyDown);
    frame.addEventListener('load', syncDockAndIsland);
    syncDockAndIsland();

    return () => {
      window.removeEventListener('scroll', syncDockAndIsland);
      window.removeEventListener('resize', syncDockAndIsland);
      window.removeEventListener('keydown', onKeyDown);
      frame.removeEventListener('load', syncDockAndIsland);
      delete window.portfolioGo;
    };
  }, [iframeRef]);

  return (
    <section className="nocturne-frame" data-section="hero">
      <iframe
        ref={iframeRef}
        id="island"
        src={ASSETS.islandPage}
        title="Yushi Yan — 3D Island Index"
        allow="autoplay"
      />
    </section>
  );
}
