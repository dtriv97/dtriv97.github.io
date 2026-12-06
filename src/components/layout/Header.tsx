import { CSSProperties, MouseEvent, useCallback, useRef, useState } from 'react';
import { navItems } from '@/data/navigation';
import { useKeyboardNav } from '@/hooks/useKeyboardNav';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { useRafScroll } from '@/hooks/useRafScroll';
import { useScrollSpy } from '@/hooks/useScrollSpy';
import { scrollToSection } from '@/lib/scrollTo';

const dockItems = navItems.filter((item) => item.id !== 'home');
const leftDockItems = dockItems.slice(0, Math.ceil(dockItems.length / 2));
const rightDockItems = dockItems.slice(Math.ceil(dockItems.length / 2));

const SectionIcon = ({ id }: { id: (typeof dockItems)[number]['id'] }) => {
  switch (id) {
    case 'about':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="nav-icon">
          <path
            fill="currentColor"
            d="M12 12a4.25 4.25 0 1 0-4.25-4.25A4.25 4.25 0 0 0 12 12Zm0 1.75c-3.55 0-6.75 1.78-6.75 4.25V19.5h13.5v-1.5c0-2.47-3.2-4.25-6.75-4.25Z"
          />
        </svg>
      );
    case 'experience':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="nav-icon">
          <path
            fill="currentColor"
            d="M9 3.75h6A1.75 1.75 0 0 1 16.75 5.5V7h2.5A1.75 1.75 0 0 1 21 8.75v9.5A1.75 1.75 0 0 1 19.25 20H4.75A1.75 1.75 0 0 1 3 18.25v-9.5A1.75 1.75 0 0 1 4.75 7H7.25V5.5A1.75 1.75 0 0 1 9 3.75Zm0 1.5a.25.25 0 0 0-.25.25V7h6.5V5.5a.25.25 0 0 0-.25-.25H9Z"
          />
        </svg>
      );
    case 'projects':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="nav-icon">
          <path
            fill="currentColor"
            d="M4.75 4.75h6.5v6.5h-6.5zm8 0h6.5v6.5h-6.5zm-8 8h6.5v6.5h-6.5zm8 0h6.5v6.5h-6.5z"
          />
        </svg>
      );
    case 'contact':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="nav-icon">
          <path
            fill="currentColor"
            d="M4.75 5.5h14.5A1.75 1.75 0 0 1 21 7.25v9.5A1.75 1.75 0 0 1 19.25 18.5H4.75A1.75 1.75 0 0 1 3 16.75v-9.5A1.75 1.75 0 0 1 4.75 5.5Zm.6 1.5 6.28 4.7a.75.75 0 0 0 .9 0l6.28-4.7Zm13.15 1.54-5.84 4.38a2.25 2.25 0 0 1-2.72 0L4.5 8.54v8.21c0 .14.11.25.25.25h14.5a.25.25 0 0 0 .25-.25Z"
          />
        </svg>
      );
    default:
      return null;
  }
};

export const Header = () => {
  const sectionIds = navItems.map((item) => item.id);
  const { active: activeId, setActive: setActiveId } = useScrollSpy(sectionIds);
  const headerRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const [dockSlidePx, setDockSlidePx] = useState(0);

  const syncDockSlide = useCallback(() => {
    const header = headerRef.current;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    if (!header || scrollable <= 0) {
      setDockSlidePx(0);
      return;
    }

    const dockHeight = header.offsetHeight;
    // Account for bottom gap so ~50% of the glass dock remains in-view at max scroll.
    const bottomGap = Number.parseFloat(getComputedStyle(header).bottom) || 0;
    const maxSlide = dockHeight * 0.5 + bottomGap;
    const range = Math.max(dockHeight * 1.5 + bottomGap, 120);
    const distanceFromBottom = scrollable - window.scrollY;
    const progress = Math.min(1, Math.max(0, 1 - distanceFromBottom / range));
    setDockSlidePx(progress * maxSlide);
  }, []);

  useRafScroll(syncDockSlide);

  useKeyboardNav({ setActiveId });

  const onNavigate = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault();
    setActiveId(id);
    scrollToSection(id);
  };

  const headerStyle = {
    '--dock-slide': `${dockSlidePx}px`,
    ...(prefersReducedMotion ? { transition: 'none' } : null),
  } as CSSProperties;

  return (
    <header
      ref={headerRef}
      className="site-header"
      style={headerStyle}
    >
      <nav className="nav-dock" aria-label="Main navigation">
        {leftDockItems.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            className={`nav-link ${activeId === item.id ? 'active' : ''}`}
            onClick={(event) => onNavigate(event, item.id)}
            aria-label={item.label}
            aria-current={activeId === item.id ? 'page' : undefined}
            title={item.label}
          >
            <SectionIcon id={item.id} />
            <span className="nav-link-label">{item.label}</span>
          </a>
        ))}

        <a
          className={`brand ${activeId === 'home' ? 'active' : ''}`}
          href="#home"
          onClick={(event) => onNavigate(event, 'home')}
          aria-label="Go to home section"
          aria-current={activeId === 'home' ? 'page' : undefined}
        >
          <span className="brand-initials" aria-hidden="true">
            DT
          </span>
        </a>

        {rightDockItems.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            className={`nav-link ${activeId === item.id ? 'active' : ''}`}
            onClick={(event) => onNavigate(event, item.id)}
            aria-label={item.label}
            aria-current={activeId === item.id ? 'page' : undefined}
            title={item.label}
          >
            <SectionIcon id={item.id} />
            <span className="nav-link-label">{item.label}</span>
          </a>
        ))}
      </nav>
    </header>
  );
};
