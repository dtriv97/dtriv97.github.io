import { RefObject, useEffect } from 'react';

const SMOOTHING_RATE = 16;
const SETTLE_THRESHOLD_PX = 0.15;
const MAX_FRAME_DT_S = 0.05;

const smoothstep = (value: number) => value * value * (3 - 2 * value);

const getLiveViewportMetrics = () => {
  const visualViewport = window.visualViewport;
  if (!visualViewport) {
    return {
      height: window.innerHeight,
      bottom: window.innerHeight,
    };
  }

  return {
    height: visualViewport.height,
    bottom: visualViewport.offsetTop + visualViewport.height,
  };
};

type CachedMetrics = {
  dockHeight: number;
  bottomGap: number;
  footerMarginTop: number;
};

export const useDockSlide = (
  headerRef: RefObject<HTMLElement | null>,
  prefersReducedMotion: boolean
) => {
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    const getFooterElements = () => {
      const footer = document.querySelector<HTMLElement>('.contact-footer');
      const section = footer?.closest<HTMLElement>('section') ?? null;
      return { footer, section };
    };

    const metrics: CachedMetrics = {
      dockHeight: 0,
      bottomGap: 0,
      footerMarginTop: 0,
    };

    const measureStaticMetrics = () => {
      metrics.dockHeight = header.offsetHeight;
      metrics.bottomGap = Number.parseFloat(getComputedStyle(header).bottom) || 0;
      const { footer } = getFooterElements();
      metrics.footerMarginTop = footer ? Number.parseFloat(getComputedStyle(footer).marginTop) || 0 : 0;
    };

    const computeTargetSlide = () => {
      const viewport = getLiveViewportMetrics();
      const scrollable = document.documentElement.scrollHeight - viewport.height;
      if (scrollable <= 1 || metrics.dockHeight <= 0) {
        return 0;
      }

      // Account for bottom gap so ~50% of the glass dock remains in-view at max scroll.
      const maxSlide = metrics.dockHeight * 0.5 + metrics.bottomGap;
      const { footer, section } = getFooterElements();

      if (footer && section) {
        const footerRect = footer.getBoundingClientRect();
        const sectionRect = section.getBoundingClientRect();
        const triggerTop = footerRect.top - metrics.footerMarginTop;
        const endBottom = sectionRect.bottom;
        const slideZone = Math.max(endBottom - triggerTop, metrics.dockHeight + metrics.bottomGap);
        const rawProgress = (viewport.bottom - triggerTop) / slideZone;
        const clamped = Math.min(1, Math.max(0, rawProgress));
        return smoothstep(clamped) * maxSlide;
      }

      const fallbackZone = metrics.dockHeight * 1.5 + metrics.bottomGap;
      const distanceFromBottom = scrollable - window.scrollY;
      const rawProgress = 1 - distanceFromBottom / fallbackZone;
      const clamped = Math.min(1, Math.max(0, rawProgress));
      return smoothstep(clamped) * maxSlide;
    };

    let currentSlide = 0;
    let targetSlide = 0;
    let lastAppliedSlide = Number.NaN;
    let rafId = 0;
    let lastFrameTime = 0;

    const applySlide = (value: number) => {
      if (Math.abs(value - lastAppliedSlide) <= 0.005) return;
      lastAppliedSlide = value;
      header.style.setProperty('--dock-slide', `${value.toFixed(2)}px`);
    };

    const step = (now: number) => {
      rafId = 0;
      targetSlide = computeTargetSlide();

      if (prefersReducedMotion) {
        currentSlide = targetSlide;
        applySlide(currentSlide);
        return;
      }

      const dt = lastFrameTime > 0 ? Math.min((now - lastFrameTime) / 1000, MAX_FRAME_DT_S) : 1 / 60;
      lastFrameTime = now;

      const delta = targetSlide - currentSlide;
      if (Math.abs(delta) <= SETTLE_THRESHOLD_PX) {
        currentSlide = targetSlide;
        applySlide(currentSlide);
        lastFrameTime = 0;
        return;
      }

      const alpha = 1 - Math.exp(-dt * SMOOTHING_RATE);
      currentSlide += delta * alpha;
      applySlide(currentSlide);

      rafId = requestAnimationFrame(step);
    };

    const scheduleSync = () => {
      if (rafId !== 0) return;
      rafId = requestAnimationFrame(step);
    };

    const handleResize = () => {
      measureStaticMetrics();
      scheduleSync();
    };

    measureStaticMetrics();
    currentSlide = computeTargetSlide();
    targetSlide = currentSlide;
    applySlide(currentSlide);

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            measureStaticMetrics();
            scheduleSync();
          })
        : null;

    resizeObserver?.observe(header);
    const { footer, section } = getFooterElements();
    if (footer) resizeObserver?.observe(footer);
    if (section) resizeObserver?.observe(section);

    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    window.visualViewport?.addEventListener('resize', scheduleSync, { passive: true });
    window.visualViewport?.addEventListener('scroll', scheduleSync, { passive: true });

    return () => {
      if (rafId !== 0) cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('resize', handleResize);
      window.visualViewport?.removeEventListener('resize', scheduleSync);
      window.visualViewport?.removeEventListener('scroll', scheduleSync);
    };
  }, [headerRef, prefersReducedMotion]);
};
