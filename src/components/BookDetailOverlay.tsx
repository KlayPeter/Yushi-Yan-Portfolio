import { useCallback, useEffect, useRef, useState } from 'react';
import { getCaseSkinStyle } from '../data/caseSkins';
import { ASSETS } from '../data/mediaPaths';
import { BOOK_COVER_PLATE, BOOK_STACK_PLATES, PROJECT_SHEETS } from '../data/projectSheets';
import { SHELF_PROJECTS } from '../data/shelfProjects';
import type { ShelfProject } from '../types/portfolio';
import { CaseMark } from './CaseMark';
import { FolioSheets } from './FolioSheets';

interface BookDetailOverlayProps {
  book: ShelfProject | null;
  sourceEl: HTMLElement | null;
  onCloseComplete: () => void;
}

function rectToInset(rect: DOMRect | null): string {
  if (!rect) return 'inset(24% 20% 24% 20% round 3px)';
  const top = Math.max(0, rect.top);
  const left = Math.max(0, rect.left);
  const right = Math.max(0, window.innerWidth - rect.right);
  const bottom = Math.max(0, window.innerHeight - rect.bottom);
  return `inset(${top.toFixed(1)}px ${right.toFixed(1)}px ${bottom.toFixed(1)}px ${left.toFixed(1)}px round 3px)`;
}

export function BookDetailOverlay({
  book,
  sourceEl,
  onCloseComplete,
}: BookDetailOverlayProps) {
  const detailRef = useRef<HTMLElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const returnBtnRef = useRef<HTMLButtonElement>(null);
  const openAnimRef = useRef<Animation | null>(null);
  const closingRef = useRef(false);
  const lastFocusRef = useRef<HTMLElement | null>(null);
  const [awayFromCover, setAwayFromCover] = useState(false);

  const isOpen = book !== null;
  const hasOriginals = Boolean(book && PROJECT_SHEETS[book.caseKey]);

  const handleClose = useCallback(() => {
    const detail = detailRef.current;
    if (!detail || closingRef.current || !book) return;
    closingRef.current = true;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fromClip = getComputedStyle(detail).clipPath;
    if (openAnimRef.current) {
      openAnimRef.current.cancel();
      openAnimRef.current = null;
    }

    const fallbackSlot = document.querySelector<HTMLElement>('#shelfBay .sb-slot');
    const targetEl =
      sourceEl && sourceEl.isConnected
        ? sourceEl
        : document.getElementById('spreadBook') ?? fallbackSlot;
    const to = rectToInset(targetEl ? targetEl.getBoundingClientRect() : null);

    if (sheetRef.current && !reduceMotion) {
      sheetRef.current.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 260,
        easing: 'ease',
        fill: 'both',
      });
    }

    const closing = detail.animate([{ clipPath: fromClip }, { clipPath: to }], {
      duration: reduceMotion ? 1 : 600,
      easing: 'cubic-bezier(.4,0,.2,1)',
      fill: 'both',
    });

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      closingRef.current = false;
      document.body.style.overflow = '';
      setAwayFromCover(false);
      onCloseComplete();
      lastFocusRef.current?.focus?.({ preventScroll: true });
    };

    closing.onfinish = finish;
    window.setTimeout(finish, (reduceMotion ? 1 : 600) + 180);
  }, [book, onCloseComplete, sourceEl]);

  // Run clip-path entrance animation whenever a book opens
  useEffect(() => {
    const detail = detailRef.current;
    if (!detail || !book) return;

    closingRef.current = false;
    lastFocusRef.current = document.activeElement as HTMLElement | null;
    document.body.classList.remove('cursor-open');
    document.body.style.overflow = 'hidden';

    detail.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    detail.getAnimations({ subtree: true }).forEach((a) => a.cancel());

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const from = rectToInset(sourceEl ? sourceEl.getBoundingClientRect() : null);

    openAnimRef.current = detail.animate(
      [{ clipPath: from }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }],
      {
        duration: reduceMotion ? 1 : 740,
        easing: 'cubic-bezier(.2,.8,.2,1)',
        fill: 'both',
      }
    );

    if (!reduceMotion) {
      detail.querySelectorAll<HTMLElement>('[data-detail-in]').forEach((el, i) => {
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

    const backBtn = detail.querySelector<HTMLButtonElement>('[data-detail-close]');
    const focusTimer = window.setTimeout(
      () => backBtn?.focus({ preventScroll: true }),
      reduceMotion ? 0 : 240
    );

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
      }
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [book, handleClose, sourceEl]);

  // Track scroll position for the floating `.case-return` shortcut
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
  }, [isOpen, book?.caseKey]);

  useEffect(() => {
    const btn = returnBtnRef.current;
    if (!btn) return;
    if (awayFromCover) {
      btn.removeAttribute('inert');
    } else {
      btn.setAttribute('inert', '');
    }
  }, [awayFromCover]);

  const num = book ? String(book.id + 1).padStart(2, '0') : '01';
  const coverPlateId = book ? BOOK_COVER_PLATE[book.caseKey] : undefined;
  const stackPlateIds = book ? BOOK_STACK_PLATES[book.caseKey] : undefined;

  return (
    <article
      ref={detailRef}
      className={`book-detail${isOpen ? ' is-open' : ''}${book?.dark ? ' is-dark-poster' : ''}${hasOriginals ? ' with-originals' : ''}${awayFromCover ? ' away-from-cover' : ''}`}
      id="bookDetail"
      hidden={!isOpen}
      data-case={book?.caseKey}
      style={getCaseSkinStyle(book?.caseKey)}
      aria-label={book ? `${book.title} — Project detail` : 'Project detail'}
    >
      {book && (
        <div className="detail-sheet" ref={sheetRef}>
          <header className="detail-top" data-detail-in>
            <span className="detail-brand">YAN YUSHI / PROJECT ARCHIVE</span>
            <span className="detail-count">
              <b>{num}</b> <i>/ {String(SHELF_PROJECTS.length).padStart(2, '0')}</i>
            </span>
            <button
              className="detail-back"
              type="button"
              data-detail-close
              onClick={handleClose}
            >
              <span className="detail-back-arrow">←</span> BACK TO SHELF
            </button>
          </header>

          <div className="detail-head" data-detail-in>
            <CaseMark caseKey={book.caseKey} />
            <p className="detail-kicker">
              <span>{book.type}</span> — <span>{book.year}</span>
            </p>
            <h1 className="detail-title">{book.title}</h1>
            <p className="detail-sub">{book.sub}</p>
          </div>

          <div className="detail-poster" data-detail-in>
            <div className="poster-art" aria-hidden="true">
              {coverPlateId ? (
                <img
                  src={ASSETS.plateUrl(coverPlateId)}
                  alt={`${book.title} · 作品封面`}
                  decoding="async"
                />
              ) : stackPlateIds ? (
                stackPlateIds.map((plateId) => (
                  <img
                    key={plateId}
                    src={ASSETS.plateUrl(plateId)}
                    alt={`${book.title} · 作品预览`}
                    decoding="async"
                  />
                ))
              ) : (
                <img src={book.coverImg} alt={book.title} decoding="async" />
              )}
            </div>
            <span className="poster-index">
              FIG. <b>{num}</b>
            </span>
            <span className="poster-tag">{book.enSub}</span>
            <span className="poster-caption">YAN YUSHI — {book.title}</span>
          </div>

          <div className="detail-info" data-detail-in>
            <div className="detail-fact">
              <span>ROLE</span>
              <b>{book.role}</b>
            </div>
            <div className="detail-fact">
              <span>DATE</span>
              <b>{book.year}</b>
            </div>
            <div className="detail-fact">
              <span>DISCIPLINE</span>
              <b>{book.type}</b>
            </div>
          </div>

          <div className="detail-tags" data-detail-in>
            {book.tags.map((tag) => (
              <span key={tag} className="detail-tag-pill">
                {tag}
              </span>
            ))}
          </div>

          <div className="detail-copy" data-detail-in>
            <p>{book.overview}</p>
            <p>{book.process}</p>
          </div>

          <FolioSheets caseKey={book.caseKey} />

          <footer className="detail-foot" data-detail-in>
            <span>© 2023–2025 YAN YUSHI</span>
            <span>
              ARCHIVE VOL. {num} // {book.categoryLabel}
            </span>
            <button
              className="detail-back"
              type="button"
              data-detail-close
              onClick={handleClose}
            >
              <span className="detail-back-arrow">←</span> BACK TO SHELF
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
        BACK TO SHELF
      </button>
    </article>
  );
}
