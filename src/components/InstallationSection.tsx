import type { MouseEvent } from 'react';
import gsap from 'gsap';
import { INSTALLATIONS } from '../data/installations';
import type { InstallationProject } from '../types/portfolio';

interface InstallationSectionProps {
  onSelectInstallation: (project: InstallationProject) => void;
}

export function InstallationSection({ onSelectInstallation }: InstallationSectionProps) {
  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    gsap.to(card, { x: x * 0.1, y: y * 0.1, duration: 0.3, ease: 'power2.out' });
  };

  const handleMouseLeave = (e: MouseEvent<HTMLDivElement>) => {
    gsap.to(e.currentTarget, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.5)' });
  };

  return (
    <div className="project-category installation-category">
      <div className="category-header">
        <h3 className="category-title">Installation</h3>
        <span className="category-count">
          {String(INSTALLATIONS.length).padStart(2, '0')}
        </span>
      </div>

      <div className="installation-grid">
        {INSTALLATIONS.map((item) => (
          <div
            key={item.caseKey}
            className="installation-card"
            data-delay={item.delay}
            role="button"
            tabIndex={0}
            aria-label={`${item.title} — ${item.enSubtitle}`}
            onClick={() => onSelectInstallation(item)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectInstallation(item);
              }
            }}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
          >
            <div className="installation-full">
              <div className={`installation-bg ${item.bgClass}`} />
              <div className="installation-content">
                <span className="inst-year">{item.year}</span>
                <h4 className="inst-title">{item.title}</h4>
                <p className="inst-desc">{item.desc}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
