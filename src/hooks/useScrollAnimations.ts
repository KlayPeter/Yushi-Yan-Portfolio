import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Registers GSAP + ScrollTrigger entrance and parallax animations across sections.
 * Respects `prefers-reduced-motion: reduce`.
 */
export function useScrollAnimations(): void {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      gsap.globalTimeline.timeScale(0);
    }

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.installation-card').forEach((card, i) => {
        gsap.to(card, {
          scrollTrigger: {
            trigger: card,
            start: 'top 85%',
            toggleActions: 'play none none reverse',
          },
          opacity: 1,
          y: 0,
          duration: 0.6,
          delay: parseFloat(card.dataset.delay ?? '') || i * 0.1,
          ease: 'power3.out',
        });
      });

      gsap.utils.toArray<HTMLElement>('.contact-item').forEach((item, i) => {
        gsap.to(item, {
          scrollTrigger: {
            trigger: item,
            start: 'top 85%',
            toggleActions: 'play none none reverse',
          },
          opacity: 1,
          y: 0,
          duration: 0.6,
          delay: parseFloat(item.dataset.delay ?? '') || i * 0.1,
          ease: 'power3.out',
        });
      });

      gsap.utils.toArray<HTMLElement>('.playground-title h1').forEach((title) => {
        gsap.to(title, {
          scrollTrigger: {
            trigger: '.playground-section',
            start: 'top 70%',
            toggleActions: 'play none none reverse',
          },
          opacity: 1,
          y: 0,
          duration: 1,
          ease: 'power3.out',
        });
      });

      gsap.utils.toArray<HTMLElement>('.section-header').forEach((header) => {
        gsap.to(header, {
          scrollTrigger: {
            trigger: header,
            start: 'top 80%',
            end: 'top 30%',
            scrub: 1,
          },
          y: -30,
          opacity: 0.5,
        });
      });

      gsap.utils.toArray<HTMLElement>('.philosophy-subtitle').forEach((subtitle) => {
        gsap.to(subtitle, {
          scrollTrigger: {
            trigger: '.philosophy-section',
            start: 'top 70%',
            toggleActions: 'play none none reverse',
          },
          opacity: 1,
          x: 0,
          scaleY: 1.2,
          duration: 0.8,
          delay: 0,
          ease: 'power3.out',
        });
      });

      gsap.utils.toArray<HTMLElement>('.philosophy-line').forEach((line, i) => {
        gsap.to(line, {
          scrollTrigger: {
            trigger: '.philosophy-section',
            start: 'top 70%',
            toggleActions: 'play none none reverse',
          },
          opacity: 1,
          x: 0,
          scaleY: 1.2,
          duration: 0.8,
          delay: i * 0.15,
          ease: 'power3.out',
        });
      });
    });

    return () => {
      ctx.revert();
    };
  }, []);
}
