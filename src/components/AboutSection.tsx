import { useState, type KeyboardEvent } from 'react';
import { ABOUT_CARDS } from '../data/aboutCards';
import { ASSETS } from '../data/mediaPaths';

interface AboutSectionProps {
  onOpenCardDetail: (cardId: number, triggerEl: HTMLElement | null) => void;
}

export function AboutSection({ onOpenCardDetail }: AboutSectionProps) {
  const [flippedIds, setFlippedIds] = useState<Set<number>>(() => new Set());

  const activateCard = (cardId: number, el: HTMLElement | null) => {
    if (flippedIds.has(cardId)) {
      onOpenCardDetail(cardId, el);
    } else {
      setFlippedIds((prev) => {
        const next = new Set(prev);
        next.add(cardId);
        return next;
      });
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>, cardId: number) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      activateCard(cardId, e.currentTarget);
    }
  };

  return (
    <section className="about-section" data-section="about">
      <div className="about-stage">
        <img className="about-stage-art" src={ASSETS.about.bgPattern} alt="" loading="lazy" decoding="async" />

        <div className="about-cards">
          {ABOUT_CARDS.map((card) => {
            const isFlipped = flippedIds.has(card.id);
            return (
              <div
                key={card.id}
                className={`about-card about-card--${card.id}${isFlipped ? ' is-flipped' : ''}`}
                role="button"
                tabIndex={0}
                aria-pressed={isFlipped}
                aria-label={card.title}
                onClick={(e) => activateCard(card.id, e.currentTarget)}
                onKeyDown={(e) => handleKeyDown(e, card.id)}
              >
                <div className="about-card-inner">
                  <div className="about-face about-face--cover">
                    <img className="about-face-img" src={card.coverImg} alt="" loading="lazy" decoding="async" />
                  </div>
                  <div className="about-face about-face--detail">
                    <img className="about-face-img" src={card.detailFaceImg} alt={card.title} loading="lazy" decoding="async" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <img
          className="about-stage-overlay about-stage-overlay--full"
          src={ASSETS.about.overlay}
          data-img="about-overlay.svg"
          alt="ABOUT ME"
        />
        <img
          className="about-overlay-layer about-overlay-layer--left"
          src={ASSETS.about.overlay}
          data-img="about-overlay.svg"
          alt=""
          aria-hidden="true"
        />
        <img
          className="about-overlay-layer about-overlay-layer--right"
          src={ASSETS.about.overlay}
          data-img="about-overlay.svg"
          alt=""
          aria-hidden="true"
        />
        <img
          className="about-overlay-layer about-overlay-layer--hint"
          src={ASSETS.about.overlay}
          data-img="about-overlay.svg"
          alt=""
          aria-hidden="true"
        />
      </div>
    </section>
  );
}
