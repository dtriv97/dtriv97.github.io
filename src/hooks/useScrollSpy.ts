import { useCallback, useEffect, useState } from 'react';

const resolveActiveSection = (ids: string[]) => {
  const scrollY = window.scrollY;
  const probe = scrollY + Math.min(160, window.innerHeight * 0.28);

  const docBottom = document.documentElement.scrollHeight - window.innerHeight - 8;
  if (scrollY >= docBottom) {
    return ids[ids.length - 1] ?? ids[0];
  }

  let active = ids[0];
  for (const id of ids) {
    const section = document.getElementById(id);
    if (!section) continue;
    if (section.offsetTop <= probe) {
      active = id;
    }
  }

  return active;
};

export const useScrollSpy = (ids: string[]) => {
  const [active, setActive] = useState(() => ids[0] ?? 'home');

  const updateActive = useCallback(() => {
    setActive(resolveActiveSection(ids));
  }, [ids]);

  useEffect(() => {
    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
    window.addEventListener('resize', updateActive);
    return () => {
      window.removeEventListener('scroll', updateActive);
      window.removeEventListener('resize', updateActive);
    };
  }, [updateActive]);

  return { active, setActive };
};
