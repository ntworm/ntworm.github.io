// The area buttons under "Selected projects" jump a long way down the page.
// A smooth scroll that long is cut short on a phone when pictures above the
// target finish loading and push it down, so the jump is immediate and is
// checked again once the page has settled.

// Sections above the target take their real height only once they are drawn,
// so the target keeps moving for a moment after the jump.
const SETTLE_EVERY_MS = 120;
const SETTLE_FOR_MS = 1500;
const TOLERANCE_PX = 6;

/** Distance between where the target sits and where the browser would put it. */
export function landingError(targetTop, scrollPaddingTop, scrollMarginTop) {
  return targetTop - (scrollPaddingTop + scrollMarginTop);
}

function px(value) {
  const n = Number.parseFloat(value);
  return Number.isFinite(n) ? n : 0;
}

export function installAreaLinks(doc = document) {
  const win = doc.defaultView;
  if (!win) return () => {};
  let timer = 0;
  const cancel = () => { win.clearInterval(timer); timer = 0; };

  const errorOf = (target) => landingError(
    target.getBoundingClientRect().top,
    px(win.getComputedStyle(doc.documentElement).scrollPaddingTop),
    px(win.getComputedStyle(target).scrollMarginTop),
  );
  // The page scrolls smoothly by its own CSS; the jump switches that off for
  // one frame so it lands at once.
  const land = (target) => {
    const root = doc.documentElement;
    const before = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    win.scrollTo(0, win.scrollY + errorOf(target));
    root.style.scrollBehavior = before;
  };
  // Where the last jump left the page. If the page is somewhere else at the
  // next check, the reader or another script scrolled it: stop correcting.
  let landedAt = 0;
  const settle = (target) => {
    if (Math.abs(win.scrollY - landedAt) > 2) { cancel(); return; }
    if (Math.abs(errorOf(target)) > TOLERANCE_PX) { land(target); landedAt = win.scrollY; }
  };

  const onClick = (event) => {
    const link = event.target instanceof win.Element ? event.target.closest('[data-area-links] a[href*="#"]') : null;
    if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const url = new URL(link.href, win.location.href);
    if (url.pathname !== win.location.pathname) return;
    const target = doc.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!target) return;
    // The page router would take this click and start its own smooth scroll.
    event.preventDefault();
    event.stopPropagation();
    cancel();
    win.history.pushState(null, '', url.hash);
    land(target);
    landedAt = win.scrollY;
    const until = Date.now() + SETTLE_FOR_MS;
    timer = win.setInterval(() => { settle(target); if (Date.now() > until) cancel(); }, SETTLE_EVERY_MS);
  };
  // The reader taking over the scroll ends the checks.
  const onUserScroll = () => cancel();

  doc.addEventListener('click', onClick, true);
  win.addEventListener('wheel', onUserScroll, { passive: true });
  win.addEventListener('touchmove', onUserScroll, { passive: true });
  win.addEventListener('keydown', onUserScroll);
  return () => {
    cancel();
    doc.removeEventListener('click', onClick, true);
    win.removeEventListener('wheel', onUserScroll);
    win.removeEventListener('touchmove', onUserScroll);
    win.removeEventListener('keydown', onUserScroll);
  };
}
