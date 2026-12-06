import { useRef } from 'react';
import { HeroCursorGlow } from '@/components/ui/HeroCursorGlow';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { scrollToSection } from '@/lib/scrollTo';

export const Hero = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const heroClassName = prefersReducedMotion
    ? 'hero-section theme-dark'
    : 'hero-section theme-dark is-animated';

  return (
    <section ref={sectionRef} id="home" className={heroClassName} aria-label="Introduction">
      <div className="hero-layer" role="presentation" />
      <HeroCursorGlow sectionRef={sectionRef} />
      <div className="hero-overlay">
        <div className="hero-kicker-block">
          <p className="hero-kicker">Software built around you</p>
          <div className="hero-rule hero-rule-top" aria-hidden="true" />
        </div>
        <div className="hero-main">
          <div className="hero-cluster">
            <p className="hero-greeting">Hi, I&apos;m</p>
            <h1>
              <span className="hero-name">Dhairya Trivedi</span>
            </h1>
            <div className="hero-rule hero-rule-mid" aria-hidden="true" />
            <p className="hero-copy">
              From writing new code to improving old code to getting AI-driven work production-ready.
            </p>
          </div>
          <div className="hero-actions">
            <button type="button" className="btn btn-primary" onClick={() => scrollToSection('experience')}>
              View experience
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => scrollToSection('contact')}>
              Get in touch
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
