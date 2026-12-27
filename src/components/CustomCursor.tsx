import { useEffect, useRef } from 'react';

const INTERACTIVE_SELECTOR = 'a, button, .project-card, .skill-tag, .hotspot';

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const followerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Skip custom cursor tracking entirely on touch / coarse-pointer devices
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return;

    const cursor = cursorRef.current;
    const follower = followerRef.current;
    if (!cursor || !follower) return;

    let mouseX = -100;
    let mouseY = -100;
    let cursorX = -100;
    let cursorY = -100;
    let followerX = -100;
    let followerY = -100;
    let ringSize = follower.offsetWidth || 40;
    let lastTime = 0;
    let rafId = 0;

    // Cache follower width via ResizeObserver instead of forcing layout inside rAF
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.borderBoxSize?.[0]?.inlineSize ?? follower.offsetWidth;
      if (w > 0) ringSize = w;
    });
    ro.observe(follower);

    const scheduleFrame = () => {
      if (!rafId) {
        lastTime = 0;
        rafId = requestAnimationFrame(animate);
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      scheduleFrame();
    };

    const onPointerOver = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (target?.closest(INTERACTIVE_SELECTOR)) {
        cursor.style.transform = 'scale(2)';
        follower.style.transform = 'scale(1.5)';
        follower.style.borderColor = 'var(--accent-red)';
      }
    };

    const onPointerOut = (e: MouseEvent) => {
      const target = e.target as Element | null;
      const related = e.relatedTarget as Element | null;
      if (target?.closest(INTERACTIVE_SELECTOR) && !related?.closest(INTERACTIVE_SELECTOR)) {
        cursor.style.transform = 'scale(1)';
        follower.style.transform = 'scale(1)';
        follower.style.borderColor = 'var(--text-secondary)';
      }
    };

    const animate = (now: number) => {
      if (!lastTime) lastTime = now;
      const steps = Math.min((now - lastTime) / (1000 / 60), 3);
      lastTime = now;

      const cursorFactor = 1 - Math.pow(1 - 0.5, steps);
      const followerFactor = 1 - Math.pow(1 - 0.35, steps);

      cursorX += (mouseX - cursorX) * cursorFactor;
      cursorY += (mouseY - cursorY) * cursorFactor;

      followerX += (cursorX - followerX) * followerFactor;
      followerY += (cursorY - followerY) * followerFactor;

      const maxLag = Math.max(ringSize / 2 - 8, 4);
      const dx = cursorX - followerX;
      const dy = cursorY - followerY;
      const dist = Math.hypot(dx, dy);

      if (dist > maxLag) {
        followerX = cursorX - (dx / dist) * maxLag;
        followerY = cursorY - (dy / dist) * maxLag;
      }

      // GPU-composited individual CSS `translate` composes cleanly with `transform: scale(...)`
      cursor.style.translate = `${(cursorX - 4).toFixed(1)}px ${(cursorY - 4).toFixed(1)}px`;
      follower.style.translate = `${(followerX - ringSize / 2).toFixed(1)}px ${(followerY - ringSize / 2).toFixed(1)}px`;

      // Sleep the rAF loop when settled to achieve 0% idle CPU/GPU usage
      const settled =
        Math.abs(mouseX - cursorX) < 0.15 &&
        Math.abs(mouseY - cursorY) < 0.15 &&
        Math.abs(cursorX - followerX) < 0.15 &&
        Math.abs(cursorY - followerY) < 0.15;

      if (settled) {
        rafId = 0;
      } else {
        rafId = requestAnimationFrame(animate);
      }
    };

    document.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseover', onPointerOver);
    document.addEventListener('mouseout', onPointerOut);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseover', onPointerOver);
      document.removeEventListener('mouseout', onPointerOut);
    };
  }, []);

  return (
    <>
      <div className="cursor" ref={cursorRef} />
      <div className="cursor-follower" ref={followerRef}>
        <span className="cursor-label">OPEN</span>
      </div>
    </>
  );
}
