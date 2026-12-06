export const scrollToSection = (id: string) => {
  const target = document.getElementById(id);
  if (!target) return;

  const offset = 20;
  const top = target.getBoundingClientRect().top + window.scrollY - offset;

  window.scrollTo({ top, behavior: 'smooth' });
};
