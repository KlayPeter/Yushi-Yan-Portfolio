import { useEffect, useRef, type RefObject } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  GUIDE_MOOD_SCRIPTS,
  GUIDE_SCENE_HOLD_POSE,
  ISLAND_SPOTS,
  ISLAND_TITLES,
} from '../data/contact';
import { ASSETS } from '../data/mediaPaths';
import type { GuideMood } from '../types/portfolio';
import type { IslandFrameWindow } from './IslandHero';

interface IslandCompanionProps {
  iframeRef: RefObject<HTMLIFrameElement | null>;
}

const POS_KEY = 'yushi.guide.position.v7';
const SYMBOLS = ['✦', '✧', '·'];

export function IslandCompanion({ iframeRef }: IslandCompanionProps) {
  const hostRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const artRef = useRef<HTMLSpanElement>(null);
  const signalsRef = useRef<HTMLSpanElement>(null);
  const speechRef = useRef<HTMLDivElement>(null);
  const wordsRef = useRef<HTMLSpanElement>(null);
  const indexBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const me = hostRef.current;
    const button = buttonRef.current;
    const art = artRef.current;
    const signals = signalsRef.current;
    const speech = speechRef.current;
    const words = wordsRef.current;
    const indexBtn = indexBtnRef.current;
    if (!me || !button || !art || !signals || !speech || !words || !indexBtn) return;

    const pref = window.matchMedia('(prefers-reduced-motion: reduce)');
    const bound = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));

    art.style.backgroundImage = `url("${ASSETS.guideAtlas}")`;

    let timers: number[] = [];
    let scene = '';
    let fold = false;
    let last = '';
    let sparkGuard = 0;
    let side: 'left' | 'right' = 'right';
    let ratio = 0.845;
    let drag: {
      id: number;
      x: number;
      y: number;
      ox: number;
      oy: number;
      moved: boolean;
    } | null = null;
    let consume = false;
    let landing: number | undefined;
    let snap: Animation | null = null;
    let hushTimer: number | undefined;
    let landmark = -1;
    let hoverSince = 0;

    try {
      const old = JSON.parse(localStorage.getItem(POS_KEY) ?? 'null') as {
        side?: string;
        ratio?: number;
      } | null;
      if (old && (old.side === 'left' || old.side === 'right') && Number.isFinite(old.ratio)) {
        side = old.side;
        ratio = bound(old.ratio!, 0, 1);
      }
    } catch {
      /* ignore */
    }
    me.dataset.side = side;

    const remember = () => {
      try {
        localStorage.setItem(POS_KEY, JSON.stringify({ side, ratio }));
      } catch {
        /* ignore */
      }
    };

    const indexPlace = () => {
      const y = speech.offsetTop - speech.offsetHeight * 0.5 - indexBtn.offsetHeight - 8;
      me.style.setProperty('--index-top', `${Math.round(y)}px`);
    };

    const ro = new ResizeObserver(indexPlace);
    ro.observe(speech);
    ro.observe(indexBtn);

    const later = (fn: () => void, ms: number) => {
      timers.push(window.setTimeout(fn, ms));
    };

    const stop = () => {
      timers.forEach(clearTimeout);
      timers = [];
      signals.replaceChildren();
      for (const a of me.getAnimations({ subtree: true })) {
        if (a !== snap) a.cancel();
      }
    };

    const frameAt = (i: number) => {
      art.style.backgroundPosition = `${[0, 50, 100][i % 3]}% ${i < 3 ? '0%' : '100%'}`;
      art.dataset.pose = String(i);
    };

    const sparks = (n: number) => {
      if (pref.matches || me.hidden) return;
      const shapes =
        n === 1 ? ['✧', '✦', '✧'] : n === 3 ? ['♥', '✦', '♥'] : n === 5 ? ['♦', '✦', '♠'] : SYMBOLS;
      const paths: [number, number, number, number][] = [
        [-5, 29, -14, -18],
        [80, 18, 14, -20],
        [7, 10, -7, -25],
      ];
      paths.forEach(([x, y, dx, dy], i) => {
        const a = document.createElement('i');
        a.textContent = shapes[i];
        a.style.left = `${x}%`;
        a.style.top = `${y}%`;
        signals.append(a);
        a.animate(
          [
            { opacity: 0, transform: 'translate(0,7px) scale(.35)' },
            { opacity: 1, offset: 0.36, transform: 'translate(0,-4px) scale(1)' },
            { opacity: 0, transform: `translate(${dx}px,${dy}px) scale(.7)` },
          ],
          { duration: 940 + i * 60, delay: i * 110, fill: 'both' }
        ).onfinish = () => a.remove();
      });
    };

    const quietIfBusy = () => {
      clearTimeout(hushTimer);
      me.classList.remove('resting');
      if (ratio > 0.22 && ratio < 0.78 && !fold) {
        hushTimer = window.setTimeout(() => {
          if (!drag) me.classList.add('resting');
        }, 5000);
      }
    };

    const bounds = () => {
      const w = document.documentElement.clientWidth;
      const h = window.innerHeight;
      const bw = button.offsetWidth;
      const bh = button.offsetHeight;
      const gx = bound(w * 0.009, 5, 20);
      const top = indexBtn.hidden
        ? 9
        : Math.max(10, 55 + speech.offsetHeight * 0.5 - bh * 0.42);
      let base = 12;

      if (scene === 'games') {
        const dockH = document.querySelector<HTMLElement>('.gp-dock')?.offsetHeight ?? 0;
        base = Math.max(base, dockH + 10);
      }
      if (scene === 'map' || scene === 'home') {
        const frame = iframeRef.current;
        const control = frame?.contentDocument?.querySelector(
          side === 'right' ? '#play' : scene === 'home' ? '#mini' : '#back'
        );
        if (control) {
          const r = control.getBoundingClientRect();
          if (r.right > w - bw - gx - 4 || r.left < bw + gx + 4) {
            base = Math.max(base, h - r.top + 8);
          }
        }
      }

      return { w, h, bw, bh, top, maxY: Math.max(top, h - bh - base), x: side === 'right' ? w - gx - bw : gx };
    };

    const place = (x: number, y: number) => {
      me.style.left = `${Math.round(x)}px`;
      me.style.top = `${Math.round(y)}px`;
    };

    const dock = (animated = false) => {
      if (drag || me.hidden) return;
      const was = me.getBoundingClientRect();
      snap?.cancel();
      me.dataset.side = side;
      const b = bounds();
      const y = bound(ratio * b.h - b.bh / 2, b.top, b.maxY);
      place(b.x, y);
      me.classList.toggle(
        'low-card',
        scene === 'about' && y + b.bh * 0.5 > window.innerHeight * 0.8 && y + b.bh < window.innerHeight - 7
      );
      quietIfBusy();
      indexPlace();
      if (animated && !pref.matches) {
        const tx = was.left - b.x;
        const ty = was.top - y;
        snap = me.animate(
          [{ transform: `translate(${tx}px,${ty}px)` }, { transform: 'translate(0,0)' }],
          {
            duration: Math.min(410, 190 + Math.abs(tx) * 0.24),
            easing: 'cubic-bezier(.2,.8,.25,1)',
          }
        );
      }
    };

    const play = (mood: GuideMood) => {
      clearTimeout(landing);
      const [first, second, hold] = GUIDE_MOOD_SCRIPTS[mood];
      if (pref.matches) {
        frameAt(hold);
        return;
      }
      frameAt(first);
      art.animate(
        [
          { translate: '0 9px', opacity: 0.25 },
          { translate: '0 -3px', opacity: 1, offset: 0.57 },
          { translate: '0 0', opacity: 1 },
        ],
        { duration: 420, easing: 'ease-out' }
      );
      sparks(first);
      later(() => {
        frameAt(second);
        if (second === 4 || second === 3) sparks(second);
      }, mood === 'hello' ? 1820 : mood === 'read' ? 450 : 1120);
      if (hold !== second) {
        later(() => {
          frameAt(hold);
          sparks(hold);
        }, mood === 'hello' ? 2840 : 1780);
      }
    };

    const bubble = (text: string) => {
      words.replaceChildren();
      const chars = Array.from(text);
      if (pref.matches) {
        words.textContent = text;
        indexPlace();
        return;
      }
      speech.animate(
        [
          { translate: '-7px 4px', opacity: 0 },
          { translate: '0 0', opacity: 1 },
        ],
        { duration: 260, fill: 'both', easing: 'ease-out' }
      );
      chars.forEach((ch, i) => {
        const el = document.createElement('span');
        el.textContent = ch;
        words.append(el);
        el.animate([{ opacity: 0 }, { opacity: 1 }], {
          delay: 85 + i * Math.min(39, 810 / chars.length),
          duration: 80,
          fill: 'backwards',
        });
      });
      indexPlace();
      dock();
    };

    const show = (key: string, text: string, mood?: GuideMood) => {
      const id = key + text;
      if (last === id) return;
      last = id;
      stop();
      if (!text) {
        me.hidden = true;
        return;
      }
      if (key !== scene) {
        fold = key === 'pause';
        scene = key;
      }
      me.dataset.at = key;
      me.hidden = false;
      dock();
      me.classList.toggle('folded', fold);
      button.setAttribute('aria-expanded', String(!fold));
      button.setAttribute('aria-label', fold ? '展开向导提示' : '收起向导提示');
      if (fold || !mood) {
        frameAt(0);
        return;
      }
      play(mood);
      bubble(text);
    };

    const pageSelectors = [
      '.philosophy-section',
      '.about-section',
      '#projectShelf',
      '#gpCategory',
      '.gallery-container',
    ];

    const update = () => {
      if (drag) return;
      indexBtn.hidden = window.scrollY < window.innerHeight * 0.55;

      const frame = iframeRef.current;
      const win = frame?.contentWindow as IslandFrameWindow | null;
      const H = window.innerHeight;
      const narrow = window.innerWidth < 850;
      const off = () => show('', '');

      if (
        !document.documentElement.classList.contains('eye-loaded') ||
        document.querySelector(
          '#gpIntro.is-active,#gpDetail:not([hidden]),#bookDetail:not([hidden]),#aboutModal.is-open,.project-modal.active'
        )
      ) {
        return off();
      }

      if (document.querySelector('#shelfSpreadBackdrop.is-open')) {
        return show(
          'spread',
          narrow ? '点书页看完整项目。' : '点书页看完整项目，按 Esc 放回书架。',
          'read'
        );
      }

      if (window.scrollY < H * 0.5 && win?.ready) {
        const c = win.document;
        const dirOpacity = Number(c.querySelector<HTMLElement>('#directory')?.style.opacity ?? 0);
        if (dirOpacity > 0.8) {
          const placeIdx = win.siteHover ?? -1;
          if (landmark !== placeIdx) {
            landmark = placeIdx;
            hoverSince = performance.now();
          }
          if (placeIdx >= 0 && performance.now() - hoverSince > 350) {
            return show(
              'map',
              `点${ISLAND_SPOTS[placeIdx]}，去看${ISLAND_TITLES[placeIdx]}。`,
              'show'
            );
          }
          return show(
            'map',
            narrow ? '拖动旋转，双击复位。点建筑进入。' : '拖动旋转小岛，双击复位。点建筑进入章节。',
            'tour'
          );
        }
        const homeOpacity = Number(c.querySelector<HTMLElement>('#home')?.style.opacity ?? 0);
        if (homeOpacity > 0.8) {
          return show('home', '向下滚动，和我们一起登岛吧！', 'hello');
        }
        return show('pause', '按住我拖动，松手就会贴到左边或右边。', 'turn');
      }

      const pages = pageSelectors.map((sel) => document.querySelector<HTMLElement>(sel));
      const i = pages.findIndex((n) => {
        if (!n) return false;
        const r = n.getBoundingClientRect();
        return r.top <= H * 0.47 && r.bottom >= H * 0.53;
      });

      switch (i) {
        case 0:
          return show(
            'intro',
            narrow ? '试试橙色的单词。' : '划过橙色的单词，看看我做过的作品。',
            'joy'
          );
        case 1:
          if (document.querySelector('.about-card.is-flipped:hover')) {
            return show('about', '再点一下，就能看到详情。', 'picked');
          }
          return show(
            'about',
            narrow ? '点一下翻牌，再点一下看详情。' : '挑一张牌，点击翻面，再点一次看详情。',
            'flip'
          );
        case 2:
          return document.querySelector('#shelfScene.is-focused')
            ? show('books', '选一本书，点开看看。', 'look')
            : show('books', '向下滚一下，拉近书架。', 'show');
        case 3:
          return show(
            'games',
            window.innerWidth < 991 ? '点标题切换，点图看详情。' : '滚一下换项目，点画面看详情。',
            'show'
          );
        case 4:
          return show(
            'gallery',
            narrow ? '滑动看看画廊里的作品。' : '滚动转动画廊，把鼠标移到中间试试。',
            'thanks'
          );
        default:
          return show('pause', '按住我拖动，松手就会贴到左边或右边。', 'turn');
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (drag || e.button !== 0 || !e.isPrimary) return;
      const r = me.getBoundingClientRect();
      snap?.cancel();
      clearTimeout(landing);
      place(r.left, r.top);
      consume = false;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, ox: e.clientX - r.left, oy: e.clientY - r.top, moved: false };
      button.setPointerCapture(e.pointerId);
    };

    const follow = (e: PointerEvent) => {
      const d = drag;
      if (!d || d.id !== e.pointerId) return;
      if (!d.moved) {
        if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) return;
        d.moved = true;
        consume = true;
        stop();
        frameAt(3);
        me.classList.add('moving');
        document.documentElement.classList.add('moving-guide');
      }
      const w = document.documentElement.clientWidth;
      place(
        bound(e.clientX - d.ox, 0, w - button.offsetWidth),
        bound(e.clientY - d.oy, 0, window.innerHeight - button.offsetHeight)
      );
      me.dataset.side = e.clientX < w / 2 ? 'left' : 'right';
    };

    const finishDrag = (e: PointerEvent, cancelled: boolean) => {
      if (!drag || drag.id !== e.pointerId) return;
      if (!cancelled) follow(e);
      const d = drag;
      drag = null;
      if (button.hasPointerCapture(e.pointerId)) button.releasePointerCapture(e.pointerId);
      if (!d.moved) return;
      if (!cancelled) {
        side = e.clientX < document.documentElement.clientWidth * 0.5 ? 'left' : 'right';
        ratio = bound((e.clientY - d.oy + button.offsetHeight / 2) / window.innerHeight, 0, 1);
        remember();
      }
      document.documentElement.classList.remove('moving-guide');
      me.classList.remove('moving');
      dock(true);
      frameAt(3);
      landing = window.setTimeout(() => {
        if (!drag) {
          frameAt(fold ? 0 : (GUIDE_SCENE_HOLD_POSE[scene] ?? 0));
          if (!fold) sparks(0);
        }
      }, 325);
    };

    const onPointerUp = (e: PointerEvent) => finishDrag(e, false);
    const onPointerCancel = (e: PointerEvent) => finishDrag(e, true);
    const onDragStart = (e: DragEvent) => e.preventDefault();

    const onClick = (e: MouseEvent) => {
      if (consume && e.detail !== 0) {
        consume = false;
        e.preventDefault();
        return;
      }
      fold = !fold;
      last = '';
      update();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
      e.preventDefault();
      e.stopPropagation();
      const box = me.getBoundingClientRect();
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        side = e.key === 'ArrowLeft' ? 'left' : 'right';
      } else {
        ratio = bound(
          (box.top + box.height * 0.5 + (e.key === 'ArrowUp' ? -32 : 32)) / window.innerHeight,
          0,
          1
        );
      }
      remember();
      dock(true);
    };

    const onMouseEnter = () => {
      quietIfBusy();
      if (!drag && !pref.matches && performance.now() > sparkGuard) {
        sparkGuard = performance.now() + 1500;
        sparks(3);
        const before = Number(art.dataset.pose);
        const alt = before === 3 ? 1 : 3;
        frameAt(alt);
        later(() => {
          if (art.dataset.pose === String(alt)) frameAt(before);
        }, 710);
      }
    };

    const onResize = () => dock();

    window.addEventListener('resize', onResize);
    button.addEventListener('pointerdown', onPointerDown);
    button.addEventListener('pointermove', follow);
    button.addEventListener('pointerup', onPointerUp);
    button.addEventListener('pointercancel', onPointerCancel);
    button.addEventListener('lostpointercapture', onPointerCancel);
    button.addEventListener('dragstart', onDragStart);
    button.addEventListener('click', onClick);
    button.addEventListener('keydown', onKeyDown);
    button.addEventListener('mouseenter', onMouseEnter);

    const atlasImg = new Image();
    atlasImg.src = ASSETS.guideAtlas;
    let pollId = 0;
    let scrollRaf = 0;
    let cancelled = false;

    const scheduleUpdate = () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        update();
      });
    };

    // Only poll lightweight hero iframe hover state when the 3D Island hero is actually visible
    const syncHeroPolling = () => {
      const heroVisible = !document.hidden && window.scrollY < window.innerHeight * 0.5;
      if (heroVisible && !pollId) {
        pollId = window.setInterval(update, 200);
      } else if (!heroVisible && pollId) {
        clearInterval(pollId);
        pollId = 0;
      }
    };

    const onScrollOrState = () => {
      syncHeroPolling();
      scheduleUpdate();
    };

    // Watch modal/spread mount/unmount & visibility changes without continuous polling
    const mo = new MutationObserver(scheduleUpdate);
    const observeStateNodes = () => {
      for (const sel of ['#shelfScene', '#shelfSpreadBackdrop', '#gpIntro']) {
        const node = document.querySelector(sel);
        if (node) {
          mo.observe(node, { attributes: true, attributeFilter: ['class', 'hidden'] });
        }
      }
      const root = document.getElementById('root');
      if (root) {
        mo.observe(root, { childList: true });
      }
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    };

    window.addEventListener('scroll', onScrollOrState, { passive: true });
    document.addEventListener('visibilitychange', syncHeroPolling);
    document.addEventListener('eyeloader:done', onScrollOrState);
    window.addEventListener('gp-intro-done', onScrollOrState);
    document.addEventListener('click', scheduleUpdate, true);

    atlasImg
      .decode()
      .catch(() => {})
      .then(() => {
        if (cancelled) return;
        observeStateNodes();
        update();
        syncHeroPolling();
      });

    return () => {
      cancelled = true;
      if (pollId) clearInterval(pollId);
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      mo.disconnect();
      clearTimeout(landing);
      clearTimeout(hushTimer);
      stop();
      ro.disconnect();
      window.removeEventListener('scroll', onScrollOrState);
      document.removeEventListener('visibilitychange', syncHeroPolling);
      document.removeEventListener('eyeloader:done', onScrollOrState);
      window.removeEventListener('gp-intro-done', onScrollOrState);
      document.removeEventListener('click', scheduleUpdate, true);
      window.removeEventListener('resize', onResize);
      button.removeEventListener('pointerdown', onPointerDown);
      button.removeEventListener('pointermove', follow);
      button.removeEventListener('pointerup', onPointerUp);
      button.removeEventListener('pointercancel', onPointerCancel);
      button.removeEventListener('lostpointercapture', onPointerCancel);
      button.removeEventListener('dragstart', onDragStart);
      button.removeEventListener('click', onClick);
      button.removeEventListener('keydown', onKeyDown);
      button.removeEventListener('mouseenter', onMouseEnter);
    };
  }, [iframeRef]);

  const handleReturnToIsland = () => {
    const frame = iframeRef.current;
    const iv = frame?.contentWindow as IslandFrameWindow | null;
    iv?.atlasReturn?.();
    window.scrollTo({ top: 0, behavior: 'instant' });
    ScrollTrigger.update();
    frame?.focus({ preventScroll: true });
  };

  return (
    <aside id="island-host" hidden aria-label="誉诗和小猫" ref={hostRef}>
      <button
        ref={buttonRef}
        type="button"
        aria-description="拖动后松手贴到最近的一边，也可用方向键调整位置"
        draggable={false}
        title="拖动换边 · 点击收起或展开提示"
        aria-label="收起向导提示"
        aria-expanded="true"
      >
        <span className="portrait" aria-hidden="true" ref={artRef} />
        <span className="signals" aria-hidden="true" ref={signalsRef} />
      </button>

      <div className="speech" aria-live="polite" aria-atomic="true" ref={speechRef}>
        <b>YUSHI</b>
        <span ref={wordsRef} />
      </div>

      <button
        ref={indexBtnRef}
        id="map-return"
        className="back-island"
        type="button"
        aria-label="Return to the island map"
        hidden
        onClick={handleReturnToIsland}
      >
        <svg viewBox="0 0 28 28" fill="none">
          <circle cx="14" cy="14" r="12" stroke="#ebc99e" />
          <path d="m19 5-2.3 11.5L9 23l2.1-11.4Z" fill="#fa7748" />
          <path d="m9 23 2.1-11.4 5.6 4.9Z" fill="#ffe8bb" />
        </svg>
        ISLAND INDEX
      </button>
    </aside>
  );
}
