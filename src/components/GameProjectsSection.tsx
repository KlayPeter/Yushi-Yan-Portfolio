import { useCallback, useEffect, useRef, useState } from 'react';
import { GAME_PROJECTS } from '../data/gameProjects';
import { scrambleWords } from '../utils/scrambleText';

interface GameProjectsSectionProps {
  activeIndex: number;
  onChangeActiveIndex: (index: number) => void;
  onOpenGameDetail: (index: number, screenEl: HTMLElement | null) => void;
  isDetailOpen: boolean;
}

export function GameProjectsSection({
  activeIndex,
  onChangeActiveIndex,
  onOpenGameDetail,
  isDetailOpen,
}: GameProjectsSectionProps) {
  const categoryRef = useRef<HTMLDivElement>(null);
  const consoleRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const dossierRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);
  const [swapping, setSwapping] = useState(false);

  const inViewRef = useRef(false);
  const activeRef = useRef(activeIndex);
  const isDetailOpenRef = useRef(isDetailOpen);
  const mountedRef = useRef(false);
  activeRef.current = activeIndex;
  isDetailOpenRef.current = isDetailOpen;

  const count = GAME_PROJECTS.length;
  const proj = GAME_PROJECTS[activeIndex] ?? GAME_PROJECTS[0];

  const playVideoSafely = useCallback((v: HTMLVideoElement | null) => {
    const category = categoryRef.current;
    if (!v || !v.getAttribute('src') || category?.classList.contains('is-concealed')) return;
    v.play().catch(() => {});
  }, []);

  const scrollToProjectIndex = useCallback(
    (index: number) => {
      const category = categoryRef.current;
      if (!category || window.matchMedia('(max-width: 990px)').matches) return;
      const totalPin = Math.max(0, category.offsetHeight - window.innerHeight);
      if (totalPin <= 0) return;
      const catTop = category.getBoundingClientRect().top + window.scrollY;
      const frac = index === 0 ? 0 : index / count + 0.08;
      const targetY = Math.max(0, Math.round(catTop + Math.min(1, frac) * totalPin));
      const html = document.documentElement;
      const prev = html.style.scrollBehavior;
      html.style.scrollBehavior = 'auto';
      window.scrollTo(0, targetY);
      html.style.scrollBehavior = prev;
    },
    [count]
  );

  const selectProject = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(count - 1, index));
      scrollToProjectIndex(clamped);
      onChangeActiveIndex(clamped);
    },
    [count, onChangeActiveIndex, scrollToProjectIndex]
  );

  // Sync stage videos, scramble title, and flicker effect when activeIndex changes
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    videoRefs.current.forEach((v, i) => {
      if (!v) return;
      if (i === activeIndex && inViewRef.current && !isDetailOpen) {
        try {
          v.currentTime = 0;
        } catch {
          /* ignore */
        }
        playVideoSafely(v);
      } else {
        v.pause();
      }
    });

    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }

    if (!reduced) {
      if (titleRef.current) scrambleWords(titleRef.current, proj.title, 14);
      setSwapping(true);
      const t = window.setTimeout(() => setSwapping(false), 40);

      if (screenRef.current) {
        screenRef.current.classList.remove('is-flicker');
        void screenRef.current.offsetWidth;
        screenRef.current.classList.add('is-flicker');
      }
      return () => clearTimeout(t);
    }
  }, [activeIndex, isDetailOpen, playVideoSafely, proj.title]);

  // Scroll-driven stepping (01 -> 04) + IntersectionObserver + keyboard navigation
  useEffect(() => {
    const category = categoryRef.current;
    const consoleEl = consoleRef.current;
    if (!category || !consoleEl) return;

    const mq = window.matchMedia('(max-width: 990px)');
    let scrollRaf = 0;

    const syncFromScroll = () => {
      scrollRaf = 0;
      if (mq.matches || isDetailOpenRef.current) return;
      if (document.documentElement.classList.contains('gp-intro-lock')) return;
      if (category.classList.contains('is-concealed')) return;

      const rect = category.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.top >= vh || rect.bottom <= 0) return;

      const totalPin = Math.max(1, category.offsetHeight - vh);
      const scrolled = Math.min(totalPin, Math.max(0, -rect.top));
      const idx = Math.min(count - 1, Math.floor((scrolled / totalPin) * count));
      if (idx !== activeRef.current) onChangeActiveIndex(idx);
    };

    const onScroll = () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(syncFromScroll);
    };

    const io = new IntersectionObserver(
      (entries) => {
        inViewRef.current = entries[0].isIntersecting;
        if (inViewRef.current && !isDetailOpenRef.current) {
          playVideoSafely(videoRefs.current[activeRef.current]);
        } else {
          videoRefs.current.forEach((v) => v?.pause());
        }
      },
      { threshold: 0 }
    );
    io.observe(category);

    const onKeyDown = (e: KeyboardEvent) => {
      if (isDetailOpenRef.current) return;
      if (document.documentElement.classList.contains('gp-intro-lock')) return;
      if (category.classList.contains('is-concealed')) return;

      const rect = consoleEl.getBoundingClientRect();
      const vh = window.innerHeight;
      const stageFocused = rect.top <= vh * 0.25 && rect.bottom >= vh * 0.75;
      if (!stageFocused) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        selectProject((activeRef.current + 1) % count);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        selectProject((activeRef.current - 1 + count) % count);
      }
    };

    const onIntroDone = () => {
      onChangeActiveIndex(0);
      if (titleRef.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        scrambleWords(titleRef.current, GAME_PROJECTS[0].title, 14);
      }
      const firstVid = videoRefs.current[0];
      if (firstVid) {
        try {
          firstVid.currentTime = 0;
        } catch {
          /* ignore */
        }
        playVideoSafely(firstVid);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('gp-intro-done', onIntroDone);

    return () => {
      cancelAnimationFrame(scrollRaf);
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('gp-intro-done', onIntroDone);
    };
  }, [count, onChangeActiveIndex, playVideoSafely, selectProject]);

  return (
    <div className="project-category gp-category" id="gpCategory" ref={categoryRef}>
      <div className="gp-console" id="gpConsole" ref={consoleRef}>
        <header className="gp-topbar">
          <div className="gp-topbar-left">
            <span className="gp-status-dot" aria-hidden="true" />
            <span className="gp-topbar-label">03 / GAME PROJECTS</span>
          </div>
          <div className="gp-topbar-center">PLAYABLE ARCHIVE // 0{count} WORLDS</div>
          <div className="gp-topbar-right" aria-live="polite">
            <span className="gp-topbar-idx" id="gpTopIdx">
              {proj.num} / 0{count}
            </span>
          </div>
        </header>

        <div className="gp-stage-grid">
          <div className="gp-media-col">
            <div className="gp-frame-wrap">
              <span className="gp-watermark" id="gpWatermark" aria-hidden="true">
                {proj.num}
              </span>
              <div className="gp-screen-shell">
                <span className="gp-cross gp-cross--tl" aria-hidden="true" />
                <span className="gp-cross gp-cross--tr" aria-hidden="true" />
                <span className="gp-cross gp-cross--bl" aria-hidden="true" />
                <span className="gp-cross gp-cross--br" aria-hidden="true" />

                <div
                  className="gp-screen"
                  id="gpScreen"
                  ref={screenRef}
                  role="button"
                  tabIndex={0}
                  aria-label={`View ${proj.title} project detail`}
                  onMouseEnter={() => {
                    if (!isDetailOpen) document.body.classList.add('cursor-open');
                  }}
                  onMouseLeave={() => document.body.classList.remove('cursor-open')}
                  onClick={() => onOpenGameDetail(activeIndex, screenRef.current)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOpenGameDetail(activeIndex, screenRef.current);
                    }
                  }}
                >
                  {GAME_PROJECTS.map((item, i) => (
                    <video
                      key={item.caseKey}
                      ref={(el) => {
                        videoRefs.current[i] = el;
                      }}
                      className={`gp-video${i === activeIndex ? ' is-active' : ''}`}
                      width={1280}
                      height={720}
                      muted
                      loop
                      playsInline
                      preload="none"
                      poster={item.poster}
                      src={item.video ?? undefined}
                      {...({ loading: 'lazy' } as Record<string, string>)}
                    />
                  ))}

                  <span className="gp-bracket gp-bracket--tl" aria-hidden="true" />
                  <span className="gp-bracket gp-bracket--tr" aria-hidden="true" />
                  <span className="gp-bracket gp-bracket--bl" aria-hidden="true" />
                  <span className="gp-bracket gp-bracket--br" aria-hidden="true" />

                  <div className="gp-preview-badge" aria-live="polite">
                    <span className="gp-status-dot" aria-hidden="true" />
                    <span id="gpPreviewLabel">PREVIEW // {proj.num}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="gp-info-col" aria-live="polite">
            <div className={`gp-dossier${swapping ? ' is-swapping' : ''}`} id="gpDossier" ref={dossierRef}>
              <div className="gp-eyebrow">
                <span className="gp-status-dot" aria-hidden="true" />
                <span id="gpMetaTag">{proj.tag}</span>
              </div>

              <h3 className="gp-title" id="gpTitle" ref={titleRef}>
                {proj.title}
              </h3>
              <p className="gp-subtitle" id="gpSubtitle">
                {proj.subtitle}
              </p>
              <p className="gp-summary" id="gpSummary">
                {proj.summary}
              </p>

              <div className="gp-specs">
                <div className="gp-spec">
                  <span className="gp-spec-label">YEAR</span>
                  <span className="gp-spec-dash" aria-hidden="true">
                    —
                  </span>
                  <b className="gp-spec-val">{proj.year}</b>
                </div>
                <div className="gp-spec">
                  <span className="gp-spec-label">DISCIPLINE</span>
                  <span className="gp-spec-dash" aria-hidden="true">
                    —
                  </span>
                  <b className="gp-spec-val">{proj.discipline}</b>
                </div>
                <div className="gp-spec">
                  <span className="gp-spec-label">SCOPE</span>
                  <span className="gp-spec-dash" aria-hidden="true">
                    —
                  </span>
                  <b className="gp-spec-val">{proj.scope}</b>
                </div>
                <div className="gp-spec">
                  <span className="gp-spec-label">STATUS</span>
                  <span className="gp-spec-dash" aria-hidden="true">
                    —
                  </span>
                  <b className="gp-spec-val">{proj.status}</b>
                </div>
              </div>

              <button
                className="gp-cta"
                id="gpViewBtn"
                type="button"
                onClick={() => onOpenGameDetail(activeIndex, screenRef.current)}
              >
                <span className="gp-cta-text">VIEW PROJECT</span>
                <span className="gp-cta-arrow" aria-hidden="true">
                  →
                </span>
                <span className="gp-cta-dot" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <nav className="gp-dock" aria-label="Game projects selector">
          {GAME_PROJECTS.map((item, i) => {
            const isActive = i === activeIndex;
            return (
              <button
                key={item.caseKey}
                className={`gp-dock-item${isActive ? ' is-active' : ''}`}
                type="button"
                data-gp-index={i}
                aria-current={isActive ? 'true' : 'false'}
                onClick={() => selectProject(i)}
              >
                <span className="gp-dock-meta">
                  <span className="gp-dock-idx">{item.num}</span>
                  <span className="gp-dock-title">{item.title}</span>
                  <span className="gp-dock-tag">{item.tag}</span>
                </span>
                <span className="gp-dock-thumb" aria-hidden="true">
                  <img src={item.poster} alt="" loading="lazy" decoding="async" />
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
