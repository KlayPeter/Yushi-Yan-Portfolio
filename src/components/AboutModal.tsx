import { useEffect, useState } from 'react';
import { ABOUT_CARDS } from '../data/aboutCards';
import { ASSETS } from '../data/mediaPaths';

interface AboutModalProps {
  activeCardId: number | null;
  onClose: () => void;
}

export function AboutModal({ activeCardId, onClose }: AboutModalProps) {
  const [pageIndex, setPageIndex] = useState(0);
  const isOpen = activeCardId !== null;
  const card = ABOUT_CARDS.find((c) => c.id === activeCardId) ?? null;
  const pages = card?.modalPages ?? [];

  // Warm detail card SVGs lazily only when the About modal is opened
  useEffect(() => {
    if (!isOpen) return;
    ABOUT_CARDS.forEach((c) => {
      c.modalPages.forEach((src) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = src;
      });
    });
  }, [isOpen]);

  useEffect(() => {
    setPageIndex(0);
  }, [activeCardId]);

  useEffect(() => {
    document.body.classList.toggle('about-modal-open', isOpen);
    return () => {
      document.body.classList.remove('about-modal-open');
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        setPageIndex((p) => Math.max(0, p - 1));
      } else if (e.key === 'ArrowRight') {
        setPageIndex((p) => Math.min(Math.max(0, pages.length - 1), p + 1));
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, pages.length]);

  return (
    <div
      className={`about-modal${isOpen ? ' is-open' : ''}`}
      id="aboutModal"
      role="dialog"
      aria-modal="true"
      aria-label={card ? `${card.title} — 个人详情` : '个人详情'}
      aria-hidden={!isOpen}
    >
      <div className="about-modal-backdrop" onClick={onClose} />
      <div className="about-modal-stage">
        <button
          className="about-modal-close"
          type="button"
          aria-label="关闭详情"
          onClick={onClose}
        >
          <img src={ASSETS.about.cancelIcon} alt="" />
        </button>

        <div className="about-modal-card" id="aboutModalCard">
          <div className="about-modal-pages" id="aboutModalPages">
            {card && pages.length === 0 && (
              <div className="about-modal-page about-modal-placeholder is-active">
                <span className="ph-label">
                  About Me · Card {String(card.id).padStart(2, '0')}
                </span>
                <span className="ph-title">SKILLS</span>
                <p className="ph-text">技能特长详情页制作中，敬请期待</p>
              </div>
            )}
            {pages.map((src, i) => (
              <img
                key={src}
                className={`about-modal-page${i === pageIndex ? ' is-active' : ''}`}
                src={src}
                alt={card?.title ?? ''}
              />
            ))}
          </div>

          <button
            className="about-modal-nav about-modal-nav--prev"
            type="button"
            aria-label="上一页"
            disabled={pages.length <= 1 || pageIndex <= 0}
            onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
          />
          <button
            className="about-modal-nav about-modal-nav--next"
            type="button"
            aria-label="下一页"
            disabled={pages.length <= 1 || pageIndex >= pages.length - 1}
            onClick={() => setPageIndex((p) => Math.min(pages.length - 1, p + 1))}
          />
        </div>
      </div>
    </div>
  );
}
