import { useEffect } from 'react';
import { navItems } from '@/data/navigation';
import { scrollToSection } from '@/lib/scrollTo';

const isTypingTarget = (target: EventTarget | null) => {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
};

type UseKeyboardNavOptions = {
  setActiveId: (id: string) => void;
};

export const useKeyboardNav = ({ setActiveId }: UseKeyboardNavOptions) => {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) return;

      const item = navItems.find((entry) => entry.shortcut === event.key);
      if (!item) return;

      event.preventDefault();
      setActiveId(item.id);
      scrollToSection(item.id);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setActiveId]);
};
