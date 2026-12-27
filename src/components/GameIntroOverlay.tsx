import { useEffect, useRef } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ASSETS } from '../data/mediaPaths';
import { scrambleChars, splitChars } from '../utils/scrambleText';

const BOOT_LINES = ['> booting game archive...', '> loading 04 projects...', '> ready.'];
const SEEN_KEY = 'yushi.game.v11.seen';

export function GameIntroOverlay() {
  const introRef = useRef<HTMLDivElement>(null);
  const loopRef = useRef<HTMLVideoElement>(null);
  const diveRef = useRef<HTMLDivElement>(null);
  const diveVideoRef = useRef<HTMLVideoElement>(null);
  const bootRef = useRef<HTMLDivElement>(null);
  const bootTextRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const intro = introRef.current;
    const category = document.querySelector<HTMLElement>('.gp-category');
    const shelf = document.getElementById('projectShelf');
    if (!intro || !category) return;

    try {
      if (sessionStorage.getItem(SEEN_KEY)) return;
    } catch {
      /* ignore */
    }

    category.classList.add('is-concealed');

    const loop = loopRef.current;
    const boot = bootRef.current;
    const bootText = bootTextRef.current;
    const words = Array.from(intro.querySelectorAll<HTMLElement>('.gp-intro-word'));
    const dive = diveRef.current;
    const diveVideo = diveVideoRef.current;
    const skip = intro.querySelector<HTMLButtonElement>('.gp-intro-skip');
    const clickLayer = intro.querySelector<HTMLButtonElement>('.gp-intro-click');
    const html = document.documentElement;

    let state: 'idle' | 'playing' | 'diving' | 'finishing' | 'done' = 'idle';
    let runId = 0;
    let typeToken = 0;
    let wheelAmount = 0;
    let wheelReadyAt = 0;
    let locked = false;
    let aligned = false;
    const activeTimers = new Set<number>();
    let mediaCleanup: (() => void) | null = null;

    words.forEach(splitChars);

    const scheduleTimer = (fn: () => void, ms: number) => {
      const token = runId;
      const id = window.setTimeout(() => {
        activeTimers.delete(id);
        if (token !== runId) return;
        fn();
      }, ms);
      activeTimers.add(id);
      return id;
    };

    const clearAllTimers = () => {
      activeTimers.forEach((id) => clearTimeout(id));
      activeTimers.clear();
    };

    const clearMediaListeners = () => {
      mediaCleanup?.();
      mediaCleanup = null;
    };

    const isAnyModalOpen = () => {
      if (window.EyeLoader && !html.classList.contains('eye-loaded')) return true;
      const bookDetail = document.getElementById('bookDetail');
      if (bookDetail && !bookDetail.hidden) return true;
      const shelfSpread = document.getElementById('shelfSpreadBackdrop');
      if (shelfSpread?.classList.contains('is-open')) return true;
      const gpDetail = document.getElementById('gpDetail');
      if (gpDetail && !gpDetail.hidden) return true;
      const aboutModal = document.getElementById('aboutModal');
      if (aboutModal?.classList.contains('is-open')) return true;
      const projectModal = document.getElementById('projectModal');
      if (projectModal?.classList.contains('active')) return true;
      return false;
    };

    const positionBoot = () => {
      if (!boot) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const s = Math.max(vw / 1920, vh / 1080);
      boot.style.left = `${(vw - 1920 * s) / 2 + 820 * s}px`;
      boot.style.top = `${(vh - 1080 * s) / 2 + 408 * s}px`;
      boot.style.fontSize = `${Math.max(7, 19 * s)}px`;
    };

    const typeBoot = () => {
      if (!bootText) return;
      const token = ++typeToken;
      bootText.textContent = '';
      let line = 0;
      let col = 0;

      const step = () => {
        if (token !== typeToken || line >= BOOT_LINES.length) return;
        const text = BOOT_LINES[line];
        bootText.textContent += text[col];
        col += 1;
        if (col >= text.length) {
          line += 1;
          col = 0;
          if (line < BOOT_LINES.length) bootText.textContent += '\n';
          scheduleTimer(step, 260);
        } else {
          scheduleTimer(step, 34);
        }
      };
      step();
    };

    const onWheel = (e: WheelEvent) => {
      if (state !== 'playing' && state !== 'diving' && state !== 'finishing') return;
      e.preventDefault();
      if (state === 'finishing' || performance.now() < wheelReadyAt) return;

      wheelAmount += Math.abs(e.deltaY);
      if (state === 'playing' && wheelAmount > 90) {
        wheelAmount = 0;
        diveIn();
      } else if (state === 'diving' && wheelAmount > 220) {
        wheelAmount = 0;
        finish(0);
      }
    };

    const onTouch = (e: TouchEvent) => {
      if (state === 'playing' || state === 'diving' || state === 'finishing') {
        e.preventDefault();
      }
    };

    const onKey = (e: KeyboardEvent) => {
      if (state !== 'playing' && state !== 'diving' && state !== 'finishing') return;
      if (['Space', 'ArrowDown', 'PageDown', 'Enter'].includes(e.code)) {
        e.preventDefault();
        if (state === 'playing') diveIn();
        else if (state === 'diving') finish(0);
      } else if (e.code === 'Escape') {
        e.preventDefault();
        finish(0);
      }
    };

    const lockScroll = () => {
      if (locked) return;
      locked = true;
      html.classList.add('gp-intro-lock');
      window.addEventListener('wheel', onWheel, { passive: false });
      window.addEventListener('touchmove', onTouch, { passive: false });
      window.addEventListener('keydown', onKey);
    };

    const unlockScroll = () => {
      if (!locked) return;
      locked = false;
      html.classList.remove('gp-intro-lock');
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchmove', onTouch);
      window.removeEventListener('keydown', onKey);
    };

    const alignToCategory = () => {
      if (aligned) return;
      aligned = true;
      const top = Math.max(0, Math.round(category.getBoundingClientRect().top + window.scrollY));
      const prevBehavior = html.style.scrollBehavior;
      const wasLocked = html.classList.contains('gp-intro-lock');
      html.style.scrollBehavior = 'auto';
      if (wasLocked) html.classList.remove('gp-intro-lock');
      window.scrollTo(0, top);
      if (wasLocked && (state === 'playing' || state === 'diving' || state === 'finishing')) {
        html.classList.add('gp-intro-lock');
      }
      html.style.scrollBehavior = prevBehavior;
    };

    const resetVisuals = () => {
      typeToken += 1;
      intro.classList.remove('is-active', 'is-diving', 'is-finished');
      intro.setAttribute('aria-hidden', 'true');
      if (bootText) bootText.textContent = '';

      words.forEach((word) => {
        splitChars(word);
        word.dataset.scrambleToken = String((Number(word.dataset.scrambleToken) || 0) + 1);
        word.querySelectorAll<HTMLElement>('.gp-ch').forEach((ch) => {
          ch.textContent = ch.dataset.o ?? '';
          ch.style.opacity = ch.dataset.o === ' ' ? '1' : '0';
        });
      });

      dive?.classList.remove('is-on');
      if (diveVideo) {
        diveVideo.pause();
        try {
          if (diveVideo.currentTime > 0.03) diveVideo.currentTime = 0;
        } catch {
          /* ignore */
        }
      }
      if (loop) {
        loop.pause();
        try {
          if (loop.currentTime > 0.03) loop.currentTime = 0;
        } catch {
          /* ignore */
        }
      }
    };

    const finish = (delay: number) => {
      if (state !== 'playing' && state !== 'diving') return;
      state = 'finishing';
      clearAllTimers();
      clearMediaListeners();

      scheduleTimer(() => {
        alignToCategory();
        category.classList.remove('is-concealed');
        try {
          sessionStorage.setItem(SEEN_KEY, '1');
        } catch {
          /* ignore */
        }
        window.dispatchEvent(new CustomEvent('gp-intro-done'));

        intro.classList.add('is-finished');
        intro.classList.remove('is-active');
        intro.setAttribute('aria-hidden', 'true');

        loop?.pause();
        diveVideo?.pause();

        scheduleTimer(() => {
          state = 'done';
          unlockScroll();
          ScrollTrigger.refresh();
        }, 420);

        scheduleTimer(() => {
          if (state === 'done') resetVisuals();
        }, 820);
      }, delay || 0);
    };

    const diveIn = () => {
      if (state !== 'playing') return;
      state = 'diving';
      wheelAmount = 0;
      wheelReadyAt = performance.now() + 600;
      clearMediaListeners();
      alignToCategory();

      intro.classList.add('is-diving');
      if (!dive || !diveVideo) {
        finish(400);
        return;
      }

      dive.classList.add('is-on');
      scheduleTimer(() => {
        if (state === 'diving' && loop) loop.pause();
      }, 500);

      try {
        if (diveVideo.currentTime > 0.03) diveVideo.currentTime = 0;
      } catch {
        /* ignore */
      }
      diveVideo.play().catch(() => {});

      const token = runId;
      const onEnded = () => {
        if (token !== runId) return;
        finish(0);
      };
      const scheduleFinish = () => {
        if (token !== runId || state !== 'diving') return;
        const dur = diveVideo.duration;
        if (Number.isFinite(dur) && dur > 0) {
          scheduleTimer(() => finish(0), Math.max(900, (dur - 0.95) * 1000));
        } else {
          scheduleTimer(() => finish(0), 5200);
        }
      };

      diveVideo.addEventListener('ended', onEnded, { once: true });
      if (diveVideo.readyState >= 1) {
        scheduleFinish();
      } else {
        diveVideo.addEventListener('loadedmetadata', scheduleFinish, { once: true });
      }

      mediaCleanup = () => {
        diveVideo.removeEventListener('ended', onEnded);
        diveVideo.removeEventListener('loadedmetadata', scheduleFinish);
      };

      scheduleTimer(() => {
        if (state === 'diving' && diveVideo.readyState < 2) finish(200);
      }, 1700);
    };

    const start = () => {
      if (state !== 'idle') return;
      runId += 1;
      clearAllTimers();
      clearMediaListeners();
      resetVisuals();

      state = 'playing';
      aligned = false;
      wheelAmount = 0;
      wheelReadyAt = performance.now() + 750;

      lockScroll();
      positionBoot();

      void intro.offsetWidth;
      intro.setAttribute('aria-hidden', 'false');
      intro.classList.add('is-active');

      if (loop) {
        try {
          if (loop.currentTime > 0.03) loop.currentTime = 0;
        } catch {
          /* ignore */
        }
        loop.play().catch(() => {});
      }

      typeBoot();

      scheduleTimer(() => {
        if (state === 'playing' || state === 'diving') {
          words.forEach((word) => scrambleChars(word, 0.075));
        }
      }, 350);

      scheduleTimer(() => {
        if (state === 'playing' || state === 'diving') alignToCategory();
      }, 380);

      scheduleTimer(() => {
        if (state === 'playing') diveIn();
      }, 4300);

      scheduleTimer(() => {
        if (state === 'playing' || state === 'diving') finish(0);
      }, 16000);
    };

    const onScroll = () => {
      if (state !== 'idle') return;
      if (isAnyModalOpen()) return;

      const rect = category.getBoundingClientRect();
      const vh = window.innerHeight;
      let shouldEnter = false;

      if (rect.top < vh && rect.bottom > 0) {
        if (rect.top >= 0) {
          if (shelf) {
            const sRect = shelf.getBoundingClientRect();
            shouldEnter = sRect.top < -30 && sRect.bottom <= vh * 0.72;
          } else {
            shouldEnter = rect.top <= vh * 0.78;
          }
        } else if (rect.bottom <= vh) {
          shouldEnter = rect.bottom >= Math.min(vh * 0.16, 120);
        } else {
          shouldEnter = true;
        }
      }

      if (shouldEnter) start();
    };

    const onSkipClick = () => finish(0);
    const onClickLayer = () => {
      if (state === 'playing') diveIn();
    };
    const onResize = () => {
      if (state === 'playing' || state === 'diving') positionBoot();
    };

    // Pre-warm workshop intro videos only once the user scrolls near the Bookshelf / Game Projects section
    let videosWarmed = false;
    const warmIntroVideos = () => {
      if (videosWarmed) return;
      videosWarmed = true;
      if (loop && loop.preload === 'none') {
        loop.preload = 'auto';
        loop.load();
      }
      if (diveVideo && diveVideo.preload === 'none') {
        diveVideo.preload = 'auto';
        diveVideo.load();
      }
    };

    const warmTarget = shelf ?? category;
    const warmObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          warmIntroVideos();
          warmObserver.disconnect();
        }
      },
      { rootMargin: '600px 0px' }
    );
    warmObserver.observe(warmTarget);

    skip?.addEventListener('click', onSkipClick);
    clickLayer?.addEventListener('click', onClickLayer);
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('eyeloader:done', onScroll);
    window.addEventListener('resize', onResize);
    onScroll();

    return () => {
      warmObserver.disconnect();
      clearAllTimers();
      clearMediaListeners();
      unlockScroll();
      skip?.removeEventListener('click', onSkipClick);
      clickLayer?.removeEventListener('click', onClickLayer);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('eyeloader:done', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <div className="gp-intro" id="gpIntro" aria-hidden="true" ref={introRef}>
      <video
        ref={loopRef}
        className="gp-intro-loop"
        width={1920}
        height={1080}
        muted
        loop
        playsInline
        preload="none"
      >
        <source src={ASSETS.workshopVideos.loop} type="video/mp4" />
      </video>
      <div className="gp-tint" aria-hidden="true" />
      <div className="gp-intro-shade" aria-hidden="true" />
      <div className="gp-intro-grain" aria-hidden="true" />

      <div className="gp-boot" id="gpBoot" aria-hidden="true" ref={bootRef}>
        <span className="gp-boot-text" ref={bootTextRef} />
        <span className="gp-boot-caret">_</span>
      </div>

      <h2 className="gp-intro-title">
        <span className="gp-intro-line">
          <span className="gp-intro-word">GAME</span>
        </span>
        <span className="gp-intro-line">
          <span className="gp-intro-word">PROJECTS</span>
        </span>
      </h2>

      <p className="gp-intro-copy">
        FOUR INTERACTIVE WORLDS ACROSS
        <br />
        GAME UI, VISUAL SYSTEMS
        <br />
        AND PLAYABLE EXPERIENCES.
      </p>

      <button className="gp-intro-skip" type="button">
        跳过开场 →
      </button>
      <div className="gp-intro-rule" aria-hidden="true" />

      <button
        className="gp-intro-click"
        type="button"
        aria-label="Enter game projects"
        tabIndex={-1}
      />

      <div className="gp-dive" aria-hidden="true" ref={diveRef}>
        <video
          ref={diveVideoRef}
          className="gp-dive-video"
          width={1920}
          height={1080}
          muted
          playsInline
          preload="none"
        >
          <source src={ASSETS.workshopVideos.dive} type="video/mp4" />
        </video>
        <div className="gp-tint" aria-hidden="true" />
        <div className="gp-dive-shade" />
      </div>
    </div>
  );
}
