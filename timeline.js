'use strict';
// The event nearest the reading position is the only active event on both dates.
(() => {
  const timelines = [...document.querySelectorAll('.timeline')];
  if (!timelines.length) return;
  let rows = [];
  let previous = null;
  let pending = false;

  function refreshRows() {
    rows = timelines.flatMap(timeline => [...timeline.querySelectorAll('.event')]);
    if (previous && !rows.includes(previous)) previous = null;
    schedule();
  }

  function findActive(viewportHeight) {
    const readingLine = viewportHeight * 0.52;
    let selected = null;
    let closest = Infinity;
    for (const row of rows) {
      const rect = row.getBoundingClientRect();
      if (rect.bottom <= 0 || rect.top >= viewportHeight) continue;
      // A partly visible row can be active at the beginning/end of the timeline.
      const distance = Math.abs((rect.top + rect.bottom) / 2 - readingLine);
      if (distance < closest) {
        closest = distance;
        selected = row;
      }
    }
    return selected;
  }

  function update() {
    pending = false;
    const active = findActive(window.innerHeight || document.documentElement.clientHeight);
    if (active === previous) return;
    if (previous) previous.classList.remove('is-active');
    if (active) active.classList.add('is-active');
    previous = active;
  }

  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(update);
  }

  refreshRows();
  window.addEventListener('scroll', schedule, {passive: true});
  window.addEventListener('resize', schedule, {passive: true});
  window.addEventListener('pageshow', schedule);
  // Re-evaluate when the Gujarati/English switch regenerates the event rows.
  const observer = new MutationObserver(refreshRows);
  timelines.forEach(timeline => observer.observe(timeline, {childList: true}));
  if ('ResizeObserver' in window) {
    const layoutObserver = new ResizeObserver(schedule);
    timelines.forEach(timeline => layoutObserver.observe(timeline));
  }
  if (document.fonts?.ready) document.fonts.ready.then(schedule);
})();
