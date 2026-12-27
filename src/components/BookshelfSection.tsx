import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getCaseSkinStyle } from '../data/caseSkins';
import { ASSETS } from '../data/mediaPaths';
import { SHELF_PROJECTS } from '../data/shelfProjects';
import type { ShelfProject } from '../types/portfolio';
import { getSpineArtDataUri } from '../utils/spineArt';

interface BookshelfSectionProps {
  onOpenBookDetail: (book: ShelfProject, sourceEl: HTMLElement | null) => void;
  isDetailOpen: boolean;
  externalFocusTrigger?: { index: number; token: number } | null;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function BookshelfSection({
  onOpenBookDetail,
  isDetailOpen,
  externalFocusTrigger,
}: BookshelfSectionProps) {
  const shelfRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<HTMLDivElement>(null);
  const bayRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<HTMLDivElement>(null);
  const spreadBackdropRef = useRef<HTMLDivElement>(null);
  const spreadBookRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<Array<HTMLDivElement | null>>([]);

  const [isFocused, setIsFocused] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState(-1);
  const [openIdx, setOpenIdx] = useState(-1);
  const [pointerVisible, setPointerVisible] = useState(false);

  const camZoomRef = useRef(0);
  const targetZoomRef = useRef(0);
  const camAnimRef = useRef(false);
  const lastCamTimeRef = useRef(0);
  const isFocusedRef = useRef(false);
  const hoveredIdxRef = useRef(-1);
  const openIdxRef = useRef(-1);
  const isDetailOpenRef = useRef(isDetailOpen);
  isDetailOpenRef.current = isDetailOpen;
  openIdxRef.current = openIdx;

  const spineUris = useMemo(
    () => SHELF_PROJECTS.map((_, i) => getSpineArtDataUri(i)),
    []
  );

  // Defer pre-decoding shelf covers & vector spines until the bookshelf approaches the viewport
  useEffect(() => {
    const shelfEl = shelfRef.current;
    if (!shelfEl) return;

    const warmCovers = () => {
      SHELF_PROJECTS.forEach((book, i) => {
        [spineUris[i], book.coverImg].forEach((src) => {
          if (!src) return;
          const img = new Image();
          img.decoding = 'async';
          img.src = src;
        });
      });
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          warmCovers();
          io.disconnect();
        }
      },
      { rootMargin: '500px 0px' }
    );
    io.observe(shelfEl);

    return () => io.disconnect();
  }, [spineUris]);

  const positionPointer = useCallback((slotEl: HTMLElement | null) => {
    const pointer = pointerRef.current;
    const scene = sceneRef.current;
    if (!pointer || !scene || !slotEl) return;

    const sceneRect = scene.getBoundingClientRect();
    const slotRect = slotEl.getBoundingClientRect();
    if (!sceneRect.width || !sceneRect.height) return;

    const xPx = slotRect.left + slotRect.width / 2 - sceneRect.left;
    const yPx = slotRect.bottom - sceneRect.top + 8;
    const clampedX = Math.max(24, Math.min(sceneRect.width - 260, xPx));
    const clampedY = Math.max(sceneRect.height * 0.42, Math.min(sceneRect.height - 130, yPx));
    pointer.style.left = `${clampedX.toFixed(1)}px`;
    pointer.style.top = `${clampedY.toFixed(1)}px`;
  }, []);

  const focusOnShelf = useCallback((smooth: boolean) => {
    const shelfEl = shelfRef.current;
    if (!shelfEl) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const vh = window.innerHeight;
    const totalPin = Math.max(0, shelfEl.offsetHeight - vh);
    const shelfTop = shelfEl.getBoundingClientRect().top + window.scrollY;
    const targetY = Math.max(0, Math.round(shelfTop + totalPin * 0.48));
    window.scrollTo({
      top: targetY,
      behavior: smooth && !reduceMotion ? 'smooth' : 'auto',
    });
  }, []);

  // Scroll-driven damped camera dolly (Wide Room -> Focused Bookshelf)
  useEffect(() => {
    const shelfEl = shelfRef.current;
    const camera = cameraRef.current;
    const bay = bayRef.current;
    if (!shelfEl || !camera || !bay) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = 0;

    const applyCameraZoom = (z: number) => {
      camZoomRef.current = z;
      const Z_MAX = 2.35;
      const effScale = 1 + (Z_MAX - 1) * z;
      const scale = effScale / Z_MAX;
      const tx = (-18.5 * z) / Z_MAX;
      const ty = (42.2 * z) / Z_MAX;
      camera.style.setProperty('--cam-scale', scale.toFixed(4));
      camera.style.setProperty('--cam-tx', `${tx.toFixed(2)}%`);
      camera.style.setProperty('--cam-ty', `${ty.toFixed(2)}%`);

      const focused = z >= 0.999 && targetZoomRef.current >= 0.999;
      if (isFocusedRef.current !== focused) {
        isFocusedRef.current = focused;
        setIsFocused(focused);
        if (!focused) {
          hoveredIdxRef.current = -1;
          setHoveredIdx(-1);
          setPointerVisible(false);
        }
      }

      if (focused && hoveredIdxRef.current !== -1 && openIdxRef.current === -1) {
        const slotEl = slotRefs.current[hoveredIdxRef.current];
        if (slotEl) {
          positionPointer(slotEl);
          setPointerVisible(true);
        }
      }
    };

    const computeTargetZoom = () => {
      const vh = window.innerHeight;
      const rect = shelfEl.getBoundingClientRect();
      const totalPin = Math.max(1, shelfEl.offsetHeight - vh);
      const scrolled = Math.min(totalPin, Math.max(0, -rect.top));
      const rawProgress = scrolled / totalPin;
      const zLinear = Math.min(1, Math.max(0, rawProgress / 0.32));
      return reduceMotion.matches ? (zLinear > 0.15 ? 1 : 0) : easeInOutCubic(zLinear);
    };

    const tickCamera = (now: number) => {
      const dt = lastCamTimeRef.current
        ? Math.min(0.05, (now - lastCamTimeRef.current) / 1000)
        : 0.016;
      lastCamTimeRef.current = now;

      const diff = targetZoomRef.current - camZoomRef.current;
      if (reduceMotion.matches || Math.abs(diff) < 0.001) {
        applyCameraZoom(targetZoomRef.current);
        camAnimRef.current = false;
        lastCamTimeRef.current = 0;
        return;
      }

      const next = camZoomRef.current + diff * (1 - Math.exp(-10 * dt));
      applyCameraZoom(next);
      rafId = requestAnimationFrame(tickCamera);
    };

    const updateFromScroll = (instant: boolean) => {
      targetZoomRef.current = computeTargetZoom();
      if (instant || reduceMotion.matches) {
        applyCameraZoom(targetZoomRef.current);
        camAnimRef.current = false;
        return;
      }
      if (!camAnimRef.current) {
        camAnimRef.current = true;
        lastCamTimeRef.current = 0;
        rafId = requestAnimationFrame(tickCamera);
      }
    };

    const onScroll = () => updateFromScroll(false);
    const onResize = () => updateFromScroll(true);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    updateFromScroll(true);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [positionPointer]);

  // Sync `inert` attribute imperatively on #shelfBay
  useEffect(() => {
    const bay = bayRef.current;
    if (!bay) return;
    if (isFocused) {
      bay.removeAttribute('inert');
    } else {
      bay.setAttribute('inert', '');
    }
  }, [isFocused]);

  const setSpreadOriginFromSlot = useCallback((index: number) => {
    const scene = sceneRef.current;
    const spreadBook = spreadBookRef.current;
    const slot = slotRefs.current[index];
    if (!scene || !spreadBook || !slot) return;

    const sRect = scene.getBoundingClientRect();
    const bRect = slot.getBoundingClientRect();
    const dx = bRect.left + bRect.width / 2 - (sRect.left + sRect.width / 2);
    const dy = bRect.top + bRect.height / 2 - (sRect.top + sRect.height / 2);
    spreadBook.style.setProperty('--from-x', `${dx.toFixed(1)}px`);
    spreadBook.style.setProperty('--from-y', `${dy.toFixed(1)}px`);
  }, []);

  const openSpread = useCallback(
    (index: number) => {
      const clamped = ((index % SHELF_PROJECTS.length) + SHELF_PROJECTS.length) % SHELF_PROJECTS.length;
      setSpreadOriginFromSlot(clamped);
      hoveredIdxRef.current = -1;
      setHoveredIdx(-1);
      setPointerVisible(false);

      const spreadBook = spreadBookRef.current;
      if (spreadBook) {
        spreadBook.style.setProperty('--tilt-x', '0deg');
        spreadBook.style.setProperty('--tilt-y', '0deg');
        void spreadBook.offsetWidth;
      }
      setOpenIdx(clamped);
    },
    [setSpreadOriginFromSlot]
  );

  const closeSpread = useCallback(() => {
    if (openIdxRef.current === -1) return;
    setSpreadOriginFromSlot(openIdxRef.current);
    document.body.classList.remove('cursor-open');
    setOpenIdx(-1);
  }, [setSpreadOriginFromSlot]);

  const switchSpread = useCallback((delta: number) => {
    setOpenIdx((prev) => {
      if (prev === -1) return prev;
      return (prev + delta + SHELF_PROJECTS.length) % SHELF_PROJECTS.length;
    });
  }, []);

  // Support browser Back/Forward history replay
  useEffect(() => {
    if (!externalFocusTrigger) return;
    focusOnShelf(false);
    openSpread(externalFocusTrigger.index);
  }, [externalFocusTrigger, focusOnShelf, openSpread]);

  // Keyboard navigation when spread is open (and detail sheet is closed)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isDetailOpenRef.current || openIdxRef.current === -1) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeSpread();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        switchSpread(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        switchSpread(1);
      }
    };
    const onDocLeave = () => document.body.classList.remove('cursor-open');

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mouseleave', onDocLeave);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mouseleave', onDocLeave);
    };
  }, [closeSpread, switchSpread]);

  const hoveredBook = hoveredIdx >= 0 ? SHELF_PROJECTS[hoveredIdx] : null;
  const activeBook = openIdx >= 0 ? SHELF_PROJECTS[openIdx] : SHELF_PROJECTS[0];
  const activeNumStr = String((openIdx >= 0 ? openIdx : 0) + 1).padStart(2, '0');
  const spreadOpen = openIdx !== -1;

  return (
    <>
      <div className="project-category project-category--shelf">
        <div className="category-header">
          <h3 className="category-title">INTERNET PRODUCTS</h3>
          <span className="category-count">
            {String(SHELF_PROJECTS.length).padStart(2, '0')}
          </span>
        </div>
      </div>

      <div className="shelf" id="projectShelf" ref={shelfRef}>
        <div className="shelf-sticky" id="shelfSticky">
          <div
            className={`shelf-scene${isFocused ? ' is-focused' : ''}${spreadOpen ? ' has-spread' : ''}`}
            id="shelfScene"
            role="region"
            aria-label="Internet products bookshelf"
            ref={sceneRef}
          >
            <div className="shelf-camera" id="shelfCamera" ref={cameraRef}>
              <img
                className="shelf-scene-bg"
                src={ASSETS.shelf.scene}
                width={3200}
                height={1800}
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
              />

              <div className="shelf-bay" id="shelfBay" ref={bayRef}>
                {SHELF_PROJECTS.map((book, i) => {
                  const num = String(i + 1).padStart(2, '0');
                  const isHovered = isFocused && hoveredIdx === i && !spreadOpen;
                  const isPulled = openIdx === i;

                  const handleHoverIn = () => {
                    if (openIdxRef.current !== -1) return;
                    hoveredIdxRef.current = i;
                    setHoveredIdx(i);
                    if (isFocusedRef.current) {
                      positionPointer(slotRefs.current[i]);
                      setPointerVisible(true);
                    }
                  };

                  const handleHoverOut = () => {
                    if (hoveredIdxRef.current === i) {
                      hoveredIdxRef.current = -1;
                      setHoveredIdx(-1);
                    }
                    setPointerVisible(false);
                  };

                  return (
                    <div
                      key={book.caseKey}
                      ref={(el) => {
                        slotRefs.current[i] = el;
                      }}
                      className={`sb-slot${isHovered ? ' is-hovered' : ''}${isPulled ? ' is-pulled' : ''}`}
                      data-book={i}
                      onMouseEnter={handleHoverIn}
                      onMouseLeave={handleHoverOut}
                    >
                      <button
                        className="sb-book"
                        disabled={!isFocused}
                        type="button"
                        aria-label={`${book.title} — ${book.sub}`}
                        onFocus={handleHoverIn}
                        onBlur={handleHoverOut}
                        onClick={() => {
                          if (!isFocusedRef.current) return;
                          openSpread(i);
                        }}
                      >
                        <div className="sb-spine">
                          <img
                            className="sb-spine-art"
                            src={spineUris[i]}
                            alt=""
                            decoding="async"
                            loading="lazy"
                          />
                          <span className="sb-spine-shade" aria-hidden="true" />
                          <div className="sb-spine-top" aria-hidden="true">
                            <span className="sb-spine-vol">{num}</span>
                            <span className="sb-spine-pip" />
                          </div>
                          <div className="sb-spine-plate" aria-hidden="true">
                            <span
                              className={
                                book.zh
                                  ? 'sb-spine-plate-title sb-spine-plate-title--zh'
                                  : 'sb-spine-plate-title'
                              }
                            >
                              {book.title}
                            </span>
                            <span className="sb-spine-plate-sub">
                              {book.spineSub || book.badgeYear}
                            </span>
                          </div>
                        </div>
                        <span className="sb-edge" aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="shelf-scene-vignette" aria-hidden="true" />

            <div className="shelf-scene-title" aria-hidden="true">
              <span>Product</span>
              <span>Archive</span>
            </div>
            <div className="shelf-scene-meta" id="shelfSceneMeta" aria-hidden="true">
              07 VOLUMES    /    SELECTED WORK
            </div>

            <button
              className="shelf-focus-cue"
              id="shelfFocusCue"
              type="button"
              aria-label="Focus on bookshelf"
              onClick={() => focusOnShelf(true)}
            >
              <span />
              <span className="shelf-focus-arrow" aria-hidden="true">
                ↓
              </span>
            </button>

            <div className="shelf-preview" id="shelfPreview" aria-hidden="true">
              <div className="shelf-preview-frame">
                <img className="shelf-preview-img" id="shelfPreviewImg" alt="" />
              </div>
            </div>

            <div
              className={`shelf-pointer${pointerVisible && isFocused && hoveredBook ? ' is-visible' : ''}`}
              id="shelfPointer"
              aria-live="polite"
              ref={pointerRef}
            >
              <span className="shelf-pointer-line" aria-hidden="true" />
              <div className="shelf-pointer-body">
                <strong className="shelf-pointer-title" id="shelfPointerTitle">
                  {hoveredBook?.title ?? ''}
                </strong>
                <span className="shelf-pointer-desc" id="shelfPointerDesc">
                  {hoveredBook?.sub ?? ''}
                </span>
              </div>
            </div>

            {/* 3D Open Two-Page Book Spread */}
            <div
              className={`shelf-spread-backdrop${spreadOpen ? ' is-open' : ''}`}
              id="shelfSpreadBackdrop"
              aria-hidden={!spreadOpen}
              ref={spreadBackdropRef}
              onClick={(e) => {
                if (e.target === e.currentTarget) closeSpread();
              }}
            >
              <div className="shelf-spread-stage" id="shelfSpreadStage">
                <div
                  className="spread-book"
                  id="spreadBook"
                  ref={spreadBookRef}
                  data-book={openIdx >= 0 ? openIdx : 0}
                  data-case={activeBook.caseKey}
                  style={getCaseSkinStyle(activeBook.caseKey)}
                  role="button"
                  tabIndex={0}
                  aria-label="Open full project detail"
                  onMouseEnter={() => {
                    if (openIdx !== -1 && !isDetailOpen) {
                      document.body.classList.add('cursor-open');
                    }
                  }}
                  onMouseLeave={() => {
                    document.body.classList.remove('cursor-open');
                    const sb = spreadBookRef.current;
                    if (sb) {
                      sb.style.setProperty('--tilt-x', '0deg');
                      sb.style.setProperty('--tilt-y', '0deg');
                    }
                  }}
                  onPointerMove={(e) => {
                    if (
                      openIdx === -1 ||
                      isDetailOpen ||
                      window.matchMedia('(prefers-reduced-motion: reduce)').matches
                    ) {
                      return;
                    }
                    const sb = spreadBookRef.current;
                    if (!sb) return;
                    const r = sb.getBoundingClientRect();
                    if (!r.width || !r.height) return;
                    const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
                    const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
                    sb.style.setProperty('--tilt-y', `${(nx * 5.5).toFixed(2)}deg`);
                    sb.style.setProperty('--tilt-x', `${(-ny * 4).toFixed(2)}deg`);
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (openIdx !== -1) {
                      onOpenBookDetail(SHELF_PROJECTS[openIdx], spreadBookRef.current);
                    }
                  }}
                  onKeyDown={(e) => {
                    if ((e.key === 'Enter' || e.key === ' ') && openIdx !== -1) {
                      e.preventDefault();
                      onOpenBookDetail(SHELF_PROJECTS[openIdx], spreadBookRef.current);
                    }
                  }}
                >
                  <div className="spread-page spread-page--left">
                    <div className="spread-page-inner">
                      <div className="spread-kicker">
                        <span id="spreadKicker">PRODUCT ARCHIVE // {activeNumStr}</span>
                        <span id="spreadYear">{activeBook.year}</span>
                      </div>
                      <h4 className="spread-title" id="spreadTitle">
                        {activeBook.title}
                      </h4>
                      <p className="spread-sub" id="spreadSub">
                        {activeBook.sub}
                      </p>
                      <p className="spread-desc" id="spreadDesc">
                        {activeBook.overview}
                      </p>
                      <div className="spread-meta-list">
                        <div>
                          <span>ROLE</span>
                          <b id="spreadRole">{activeBook.role}</b>
                        </div>
                        <div>
                          <span>TYPE</span>
                          <b id="spreadType">{activeBook.type}</b>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="spread-gutter" aria-hidden="true" />

                  <div className="spread-page spread-page--right">
                    <div className="spread-right-art" id="spreadRightArt" aria-hidden="true">
                      <img src={activeBook.coverImg} alt={activeBook.title} />
                    </div>
                    <span className="spread-right-fig" id="spreadRightFig">
                      FIG. {activeNumStr}
                    </span>
                    <span className="spread-open-pill" aria-hidden="true">
                      查看详情 →
                    </span>
                  </div>
                </div>

                <div className="spread-controls">
                  <button
                    className="spread-btn"
                    type="button"
                    id="spreadPrev"
                    aria-label="Previous volume"
                    onClick={(e) => {
                      e.stopPropagation();
                      switchSpread(-1);
                    }}
                  >
                    ← PREV
                  </button>
                  <span className="spread-hint">
                    Click the page to open · Esc puts it back
                  </span>
                  <button
                    className="spread-btn"
                    type="button"
                    id="spreadPutBack"
                    aria-label="Put book back"
                    onClick={(e) => {
                      e.stopPropagation();
                      closeSpread();
                    }}
                  >
                    PUT BACK ×
                  </button>
                  <button
                    className="spread-btn"
                    type="button"
                    id="spreadNext"
                    aria-label="Next volume"
                    onClick={(e) => {
                      e.stopPropagation();
                      switchSpread(1);
                    }}
                  >
                    NEXT →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
