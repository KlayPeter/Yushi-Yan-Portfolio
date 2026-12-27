import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { INTERACTION_TRAIL_IMAGES, PLAYGROUND_TRAIL_IMAGES } from '../data/mediaPaths';
import type { TrailImageItem } from '../types/portfolio';

interface ImageMeta {
  width: number;
  height: number;
  aspectRatio: number;
  loaded: boolean;
  failed: boolean;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function PhilosophySection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia('(max-width: 768px)').matches) return;

    const groups: Record<'interaction' | 'playground', TrailImageItem[]> = {
      interaction: shuffle(INTERACTION_TRAIL_IMAGES),
      playground: shuffle(PLAYGROUND_TRAIL_IMAGES),
    };

    const cache: Record<'interaction' | 'playground', HTMLImageElement[]> = {
      interaction: [],
      playground: [],
    };
    const dims: Record<'interaction' | 'playground', ImageMeta[]> = {
      interaction: [],
      playground: [],
    };

    let preloaded = false;
    const preloadTrailImages = () => {
      if (preloaded) return;
      preloaded = true;
      // Silently preload optional external media/ photos only when this section approaches the viewport
      (['interaction', 'playground'] as const).forEach((groupName) => {
        groups[groupName].forEach((item, index) => {
          const img = new Image();
          img.decoding = 'async';
          cache[groupName][index] = img;
          dims[groupName][index] = {
            width: item.width,
            height: item.height,
            aspectRatio: item.width / item.height,
            loaded: false,
            failed: false,
          };
          img.onload = () => {
            const w = img.naturalWidth || item.width;
            const h = img.naturalHeight || item.height;
            dims[groupName][index] = {
              width: w,
              height: h,
              aspectRatio: w / h,
              loaded: true,
              failed: false,
            };
          };
          img.onerror = () => {
            dims[groupName][index] = {
              width: 0,
              height: 0,
              aspectRatio: 1,
              loaded: false,
              failed: true,
            };
          };
          img.src = item.src;
        });
      });
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          preloadTrailImages();
          io.disconnect();
        }
      },
      { threshold: 0.05 }
    );
    io.observe(section);

    const intervalIds: Record<string, number | null> = {};
    const queues: Record<string, number[]> = { interaction: [], playground: [] };
    const lastIdx: Record<string, number> = { interaction: -1, playground: -1 };
    let trailZ = 10000;

    const nextIndex = (id: 'interaction' | 'playground'): number => {
      const len = cache[id].length;
      const queue = queues[id];
      for (let attempt = 0; attempt < len * 2; attempt++) {
        if (!queue.length) {
          const fresh = shuffle(Array.from({ length: len }, (_, i) => i));
          if (fresh.length > 1 && fresh[0] === lastIdx[id]) {
            const swap = 1 + Math.floor(Math.random() * (fresh.length - 1));
            [fresh[0], fresh[swap]] = [fresh[swap], fresh[0]];
          }
          queue.push(...fresh);
        }
        const idx = queue.shift()!;
        const meta = dims[id][idx];
        if (meta && !meta.failed && meta.loaded) {
          lastIdx[id] = idx;
          return idx;
        }
      }
      return -1;
    };

    const spawnCard = (hotspot: HTMLElement, id: 'interaction' | 'playground') => {
      const idx = nextIndex(id);
      if (idx < 0) return;

      const cachedImg = cache[id][idx];
      const meta = dims[id][idx];
      const card = document.createElement('div');
      card.className = 'trail-card';

      const baseRotation = Math.random() * 20 - 10;
      const targetArea = 240 * 240;
      const maxWidth = 360;
      const maxHeight = 340;
      const ratio = meta?.aspectRatio || 1;

      let cardW = Math.sqrt(targetArea * ratio);
      let cardH = cardW / ratio;
      if (cardW > maxWidth) {
        const s = maxWidth / cardW;
        cardW *= s;
        cardH *= s;
      }
      if (cardH > maxHeight) {
        const s = maxHeight / cardH;
        cardW *= s;
        cardH *= s;
      }

      const secRect = section.getBoundingClientRect();
      const spotRect = hotspot.getBoundingClientRect();
      const cx = spotRect.left + spotRect.width / 2 - secRect.left;
      const cy = spotRect.top + spotRect.height / 2 - secRect.top;

      card.style.width = `${Math.round(cardW)}px`;
      card.style.height = 'auto';
      card.style.position = 'absolute';
      card.style.left = `${cx}px`;
      card.style.top = `${cy}px`;
      card.style.zIndex = String(++trailZ);

      const img = document.createElement('img');
      img.alt = '';
      img.src = cachedImg.src;
      card.appendChild(img);
      section.appendChild(card);

      gsap.fromTo(
        card,
        { xPercent: -50, yPercent: -50, opacity: 0, scale: 0.85, y: 60, rotation: baseRotation },
        {
          xPercent: -50,
          yPercent: -50,
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.7,
          ease: 'power4.out',
        }
      );

      gsap.delayedCall(0.7, () => {
        if (!card.parentNode) return;
        const floatDuration = 2.5 + Math.random() * 1.5;
        gsap
          .timeline({ repeat: -1 })
          .to(card, { y: -8, rotation: baseRotation + 1, duration: floatDuration / 2, ease: 'sine.inOut' })
          .to(card, { y: 8, rotation: baseRotation - 1, duration: floatDuration / 2, ease: 'sine.inOut' });
      });

      gsap.to(card, {
        opacity: 0,
        scale: 0.8,
        duration: 0.4,
        delay: 1.8,
        ease: 'power2.in',
        onComplete: () => card.remove(),
      });
    };

    const hotspots = Array.from(section.querySelectorAll<HTMLElement>('.hotspot'));
    const cleanups: Array<() => void> = [];

    hotspots.forEach((hotspot) => {
      const id = hotspot.dataset.hotspot as 'interaction' | 'playground';
      if (!id) return;

      const onEnter = () => {
        preloadTrailImages();
        if (intervalIds[id]) window.clearInterval(intervalIds[id]!);
        intervalIds[id] = window.setInterval(() => spawnCard(hotspot, id), 280);
      };
      const onLeave = () => {
        if (intervalIds[id]) {
          window.clearInterval(intervalIds[id]!);
          intervalIds[id] = null;
        }
      };

      hotspot.addEventListener('mouseenter', onEnter);
      hotspot.addEventListener('mouseleave', onLeave);
      cleanups.push(() => {
        onLeave();
        hotspot.removeEventListener('mouseenter', onEnter);
        hotspot.removeEventListener('mouseleave', onLeave);
      });
    });

    return () => {
      io.disconnect();
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return (
    <section className="philosophy-section" data-section="philosophy-statement" ref={sectionRef}>
      <div className="philosophy-content">
        <div className="philosophy-subtitle">
          DESIGNING DIGITAL EXPERIENCES ACROSS PRODUCTS, PLAY &amp; SPACE
        </div>
        <div className="philosophy-line">
          Every{' '}
          <span className="underline hotspot" data-hotspot="interaction">
            interaction
          </span>{' '}
          leaves a trace.
        </div>
        <div className="philosophy-line">I shape digital experiences.</div>
        <div className="philosophy-line">Between systems. Between stories.</div>
        <div className="philosophy-line">Between realities.</div>
        <div className="philosophy-line">
          My curiosity. My{' '}
          <span className="underline hotspot" data-hotspot="playground">
            playground
          </span>
          .
        </div>
      </div>
    </section>
  );
}
