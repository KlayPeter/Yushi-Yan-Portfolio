import { useCallback, useEffect, useRef, useState } from 'react';
import { getCaseSkinStyle } from '../data/caseSkins';
import { GAME_PROJECTS } from '../data/gameProjects';
import { PROJECT_SHEETS } from '../data/projectSheets';
import { CaseMark } from './CaseMark';
import { FolioSheets } from './FolioSheets';

interface GameDetailOverlayProps {
  projectIndex: number | null;
  sourceEl: HTMLElement | null;
  onSwitchProject: (nextIndex: number) => void;
  onCloseComplete: () => void;
}

function rectToInset(rect: DOMRect | null): string {
  if (!rect) return 'inset(18% 36% 18% 6% round 0px)';
  const top = Math.max(0, rect.top);
  const left = Math.max(0, rect.left);
  const right = Math.max(0, window.innerWidth - rect.right);
  const bottom = Math.max(0, window.innerHeight - rect.bottom);
  return `inset(${top.toFixed(1)}px ${right.toFixed(1)}px ${bottom.toFixed(1)}px ${left.toFixed(1)}px round 0px)`;
}

export function GameDetailOverlay({
  projectIndex,
  sourceEl,
  onSwitchProject,
  onCloseComplete,
}: GameDetailOverlayProps) {
  const detailRef = useRef<HTMLElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const returnBtnRef = useRef<HTMLButtonElement>(null);
  const openAnimRef = useRef<Animation | null>(null);
  const closingRef = useRef(false);
  const wasOpenRef = useRef(false);
  const lastFocusRef = useRef<HTMLElement | null>(null);
  const [awayFromCover, setAwayFromCover] = useState(false);

  const isOpen = projectIndex !== null;
  const proj = projectIndex !== null ? GAME_PROJECTS[projectIndex] : null;
  const hasOriginals = Boolean(proj && PROJECT_SHEETS[proj.caseKey]);
  const count = GAME_PROJECTS.length;

  const handleClose = useCallback(() => {
    const detail = detailRef.current;
    if (!detail || closingRef.current || projectIndex === null) return;
    closingRef.current = true;
    videoRef.current?.pause();

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fromClip = getComputedStyle(detail).clipPath;
    if (openAnimRef.current) {
      openAnimRef.current.cancel();
      openAnimRef.current = null;
    }

    const screenEl = sourceEl?.isConnected ? sourceEl : document.getElementById('gpScreen');
    const to = rectToInset(screenEl ? screenEl.getBoundingClientRect() : null);

    if (sheetRef.current && !reduceMotion) {
      sheetRef.current.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 260,
        easing: 'ease',
        fill: 'both',
      });
    }

    const closing = detail.animate([{ clipPath: fromClip }, { clipPath: to }], {
      duration: reduceMotion ? 1 : 580,
      easing: 'cubic-bezier(.4,0,.2,1)',
      fill: 'both',
    });

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      closingRef.current = false;
      wasOpenRef.current = false;
      document.body.style.overflow = '';
      setAwayFromCover(false);
      onCloseComplete();
      lastFocusRef.current?.focus?.({ preventScroll: true });
    };

    closing.onfinish = finish;
    window.setTimeout(finish, (reduceMotion ? 1 : 580) + 180);
  }, [onCloseComplete, projectIndex, sourceEl]);

  // Entrance clip-path animation (only on initial open, not when switching prev/next)
  useEffect(() => {
    const detail = detailRef.current;
    if (!detail || projectIndex === null) {
      wasOpenRef.current = false;
      return;
    }

    detail.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.body.style.overflow = 'hidden';

    const v = videoRef.current;
    if (v && proj) {
      v.pause();
      if (proj.video) {
        v.muted = true;
        v.load();
        v.play().catch(() => {});
      }
    }

    if (!wasOpenRef.current) {
      wasOpenRef.current = true;
      closingRef.current = false;
      lastFocusRef.current = document.activeElement as HTMLElement | null;
      document.body.classList.remove('cursor-open');
      detail.getAnimations({ subtree: true }).forEach((a) => a.cancel());

      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const screenEl = sourceEl?.isConnected ? sourceEl : document.getElementById('gpScreen');
      const from = rectToInset(screenEl ? screenEl.getBoundingClientRect() : null);

      openAnimRef.current = detail.animate(
        [{ clipPath: from }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }],
        {
          duration: reduceMotion ? 1 : 720,
          easing: 'cubic-bezier(.2,.8,.2,1)',
          fill: 'both',
        }
      );

      if (!reduceMotion) {
        detail.querySelectorAll<HTMLElement>('[data-gp-detail-in]').forEach((el, i) => {
          el.animate(
            [
              { opacity: 0, transform: 'translateY(22px)' },
              { opacity: 1, transform: 'translateY(0px)' },
            ],
            {
              duration: 620,
              delay: 200 + i * 55,
              easing: 'cubic-bezier(.2,.8,.2,1)',
              fill: 'both',
            }
          );
        });
      }

      const back = detail.querySelector<HTMLButtonElement>('[data-gp-detail-close]');
      window.setTimeout(() => back?.focus({ preventScroll: true }), reduceMotion ? 0 : 240);
    }
  }, [proj, projectIndex, sourceEl]);

  // Keyboard shortcuts while detail page is open
  useEffect(() => {
    if (projectIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target === videoRef.current && e.key !== 'Escape') return;
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onSwitchProject((projectIndex + 1) % count);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onSwitchProject((projectIndex - 1 + count) % count);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [count, handleClose, onSwitchProject, projectIndex]);

  // Floating return button scroll threshold
  useEffect(() => {
    const page = detailRef.current;
    if (!page || !isOpen) {
      setAwayFromCover(false);
      return;
    }

    const sync = () => {
      const h = page.clientHeight;
      const range = page.scrollHeight - h;
      const threshold = range >= h ? h : Math.max(96, range / 2);
      setAwayFromCover(h > 0 && page.scrollTop >= threshold - 0.5);
    };

    const ro = new ResizeObserver(sync);
    ro.observe(page);
    if (sheetRef.current) ro.observe(sheetRef.current);
    page.addEventListener('scroll', sync, { passive: true });
    sync();

    return () => {
      ro.disconnect();
      page.removeEventListener('scroll', sync);
    };
  }, [isOpen, proj?.caseKey]);

  useEffect(() => {
    const btn = returnBtnRef.current;
    if (!btn) return;
    if (awayFromCover) {
      btn.removeAttribute('inert');
    } else {
      btn.setAttribute('inert', '');
    }
  }, [awayFromCover]);

  return (
    <article
      ref={detailRef}
      className={`gp-detail${isOpen ? ' is-open' : ''}${hasOriginals ? ' with-originals' : ''}${proj?.video ? ' has-film' : ''}${awayFromCover ? ' away-from-cover' : ''}`}
      id="gpDetail"
      hidden={!isOpen}
      data-case={proj?.caseKey}
      style={getCaseSkinStyle(proj?.caseKey)}
      aria-label={proj ? `${proj.title} — Game project detail` : 'Game project detail'}
    >
      {proj && (
        <div className="gp-detail-sheet" ref={sheetRef}>
          <header className="gp-detail-top" data-gp-detail-in>
            <span className="gp-detail-brand">
              <span className="gp-status-dot" aria-hidden="true" />
              YAN YUSHI / GAME ARCHIVE
            </span>
            <span className="gp-detail-count">
              <b>{proj.num}</b> <i>/ 0{count}</i>
            </span>
            <button
              className="gp-detail-back"
              type="button"
              data-gp-detail-close
              onClick={handleClose}
            >
              <span className="gp-detail-back-arrow">←</span> BACK TO PROJECTS
            </button>
          </header>

          <div className="gp-detail-head" data-gp-detail-in>
            <CaseMark caseKey={proj.caseKey} />
            <p className="gp-detail-kicker">
              <span>{proj.discipline}</span> — <span>{proj.year}</span>
            </p>
            <h1 className="gp-detail-title">{proj.title}</h1>
            <p className="gp-detail-sub">{proj.subtitle}</p>
          </div>

          <div className="gp-detail-media" data-gp-detail-in>
            <video
              ref={videoRef}
              className="gp-detail-video"
              id="gpDetailVideo"
              width={1280}
              height={720}
              muted
              loop
              playsInline
              preload="metadata"
              controls={Boolean(proj.video)}
              poster={proj.poster}
              src={proj.video ?? undefined}
              aria-label={proj.title}
            />
            <span className="gp-bracket gp-bracket--tl" aria-hidden="true" />
            <span className="gp-bracket gp-bracket--tr" aria-hidden="true" />
            <span className="gp-bracket gp-bracket--bl" aria-hidden="true" />
            <span className="gp-bracket gp-bracket--br" aria-hidden="true" />
            <span className="gp-detail-fig">
              FIG. <b>{proj.num}</b> // PROJECT VIEW
            </span>
            <span className="gp-detail-caption">YAN YUSHI — {proj.title}</span>
          </div>

          <div className="gp-detail-info" data-gp-detail-in>
            <div className="gp-detail-fact">
              <span>ROLE</span>
              <b>{proj.role}</b>
            </div>
            <div className="gp-detail-fact">
              <span>YEAR</span>
              <b>{proj.year}</b>
            </div>
            <div className="gp-detail-fact">
              <span>DISCIPLINE</span>
              <b>{proj.discipline}</b>
            </div>
            <div className="gp-detail-fact">
              <span>SCOPE</span>
              <b>{proj.scope}</b>
            </div>
          </div>

          <div className="gp-detail-copy" data-gp-detail-in>
            <div className="gp-detail-col">
              <span className="gp-detail-label">01 // OVERVIEW</span>
              <p>{proj.overview}</p>
            </div>
            <div className="gp-detail-col">
              <span className="gp-detail-label">02 // SYSTEM &amp; CRAFT</span>
              <p>{proj.process}</p>
            </div>
          </div>

          {!hasOriginals && (
            <div className="gp-detail-boards" data-gp-detail-in>
              <div className="gp-detail-board">
                <span className="gp-board-tag">BOARD 01 // HUD &amp; VISUAL SYSTEM</span>
                <span className="gp-board-ph">
                  PLACEHOLDER VISUAL — READY FOR CASE STUDY ARTWORK
                </span>
              </div>
              <div className="gp-detail-board">
                <span className="gp-board-tag">BOARD 02 // INTERACTION &amp; MENU FLOW</span>
                <span className="gp-board-ph">
                  PLACEHOLDER VISUAL — READY FOR CASE STUDY ARTWORK
                </span>
              </div>
            </div>
          )}

          <FolioSheets caseKey={proj.caseKey} />

          <footer className="gp-detail-foot" data-gp-detail-in>
            <div className="gp-detail-switch">
              <button
                className="gp-detail-nav"
                type="button"
                onClick={() => onSwitchProject((projectIndex! - 1 + count) % count)}
              >
                ← PREV PROJECT
              </button>
              <button
                className="gp-detail-nav"
                type="button"
                onClick={() => onSwitchProject((projectIndex! + 1) % count)}
              >
                NEXT PROJECT →
              </button>
            </div>
            <button
              className="gp-detail-back"
              type="button"
              data-gp-detail-close
              onClick={handleClose}
            >
              <span className="gp-detail-back-arrow">←</span> BACK TO PROJECTS
            </button>
          </footer>
        </div>
      )}

      <button
        ref={returnBtnRef}
        type="button"
        className="case-return"
        onClick={handleClose}
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20 12H4m7-7-7 7 7 7" />
        </svg>
        BACK TO PROJECTS
      </button>
    </article>
  );
}
