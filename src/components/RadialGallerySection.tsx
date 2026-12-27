import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { RADIAL_GALLERY_ITEMS } from '../data/installations';

gsap.registerPlugin(ScrollTrigger);

export function RadialGallerySection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const wheelRef = useRef<HTMLDivElement>(null);
  const centerTextRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const wheel = wheelRef.current;
    const centerText = centerTextRef.current;
    if (!container || !wheel || !centerText) return;

    const fit = () => {
      const diameter = parseFloat(getComputedStyle(container).getPropertyValue('--diameter')) || 1110;
      const ratio = Math.min(1, (window.innerHeight * 0.935) / diameter, (window.innerWidth * 0.94) / diameter);
      container.style.setProperty('--fit-orbit', String(ratio));
    };
    fit();
    window.addEventListener('resize', fit);

    const ctx = gsap.context(() => {
      const cards = wheel.querySelectorAll('.card');
      gsap.fromTo(
        cards,
        { opacity: 0, scale: 0.9 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.8,
          stagger: 0.08,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: container,
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        }
      );

      gsap.fromTo(
        centerText,
        { opacity: 0, scale: 0.8 },
        {
          opacity: 0.4,
          scale: 1,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: container,
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        }
      );

      gsap.to(wheel, {
        rotation: 360,
        ease: 'none',
        scrollTrigger: {
          trigger: container,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1,
        },
      });
    }, container);

    const onEnter = () => {
      gsap.to(centerText, { opacity: 1, duration: 0.4, ease: 'power2.out' });
      gsap.to(wheel, { scale: 0.8, duration: 0.5, ease: 'back.out(1.2)' });
    };
    const onLeave = () => {
      gsap.to(centerText, { opacity: 0.4, duration: 0.4, ease: 'power2.out' });
      gsap.to(wheel, { scale: 1, duration: 0.5, ease: 'back.out(1.2)' });
    };

    centerText.addEventListener('mouseenter', onEnter);
    centerText.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('resize', fit);
      centerText.removeEventListener('mouseenter', onEnter);
      centerText.removeEventListener('mouseleave', onLeave);
      ctx.revert();
    };
  }, []);

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return (
    <div className="gallery-container" ref={containerRef}>
      <h2 className="center-text" ref={centerTextRef}>
        <span>See more</span>
        <span>work</span>
      </h2>

      <div className="orbit-fit">
        <div className="cards-wheel-wrapper" ref={wheelRef}>
          {RADIAL_GALLERY_ITEMS.map((item) => (
            <div key={item.deg} className={`card deg-${item.deg}`}>
              <div className="card-content">
                {item.kind === 'image' ? (
                  <img
                    src={item.src}
                    alt={item.alt}
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <video
                    width={420}
                    height={300}
                    poster={item.poster}
                    src={item.src}
                    autoPlay={!prefersReducedMotion && Boolean(item.src)}
                    loop
                    muted
                    playsInline
                    preload="none"
                    {...({ loading: 'lazy' } as Record<string, string>)}
                  />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
