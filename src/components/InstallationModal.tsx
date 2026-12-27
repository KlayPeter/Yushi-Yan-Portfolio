import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { getCaseSkinStyle } from '../data/caseSkins';
import type { InstallationProject } from '../types/portfolio';

interface InstallationModalProps {
  project: InstallationProject | null;
  onClose: () => void;
}

export function InstallationModal({ project, onClose }: InstallationModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const isOpen = project !== null;

  useEffect(() => {
    if (!isOpen) return;
    const modal = modalRef.current;
    const content = contentRef.current;
    if (modal) modal.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.body.style.overflow = 'hidden';

    if (content) {
      gsap.set(content, { opacity: 1, y: 0 });
      gsap.from(content, { opacity: 0, y: 50, duration: 0.5, ease: 'power3.out' });
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose, project]);

  const num = project ? String(project.id + 1).padStart(2, '0') : '01';

  return (
    <div
      ref={modalRef}
      className={`project-modal${isOpen ? ' active' : ''}`}
      id="projectModal"
      data-case={project?.caseKey}
      style={getCaseSkinStyle(project?.caseKey)}
      role="dialog"
      aria-modal="true"
      aria-hidden={!isOpen}
      aria-label={project?.title ?? '装置作品详情'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal-close"
        role="button"
        tabIndex={0}
        aria-label="关闭项目"
        onClick={onClose}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onClose();
          }
        }}
      >
        <span />
        <span />
      </div>

      <div className="modal-content" ref={contentRef}>
        {project && (
          <>
            <div className="modal-header">
              <span className="modal-year">
                {num}　/　{project.year}
              </span>
              <h2 className="modal-title">{project.title}</h2>
              <p className="modal-type">{project.enSubtitle}</p>
            </div>
            <div className="modal-body">
              <p>{project.label}</p>
              <figure>
                <img src={project.studyImg} alt={`${project.title} · 视觉占位`} />
                <figcaption>STUDY　{num}　 /　 视觉占位</figcaption>
              </figure>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
