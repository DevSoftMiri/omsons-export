"use client";

import { useEffect } from "react";

/* Auto-advancing horizontal card slider for narrow screens.

   The track is an ordinary scroll container with CSS scroll-snap, so swiping,
   keyboard scrolling and links all keep working; this only nudges it along on
   a timer. It steps left to right one card at a time and wraps back to the
   first card at the end. Touching the track pauses it for a while, and it
   stops entirely when the reader prefers reduced motion or the page is
   hidden. */

const STEP_MS = 3500;
const RESUME_AFTER_TOUCH_MS = 7000;
const END_TOLERANCE_PX = 8;

export default function useAutoSlider(trackRef, { query = "(max-width: 700px)" } = {}) {
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;

    const narrow = window.matchMedia(query);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    let timer = 0;
    let resumeTimer = 0;

    const cardStride = () => {
      const card = track.firstElementChild;
      if (!card) return 0;
      const gap = parseFloat(window.getComputedStyle(track).columnGap) || 0;
      return card.getBoundingClientRect().width + gap;
    };

    const advance = () => {
      if (!narrow.matches || document.hidden) return;

      const stride = cardStride();
      if (!stride) return;

      const atEnd =
        track.scrollLeft + track.clientWidth >= track.scrollWidth - END_TOLERANCE_PX;

      track.scrollTo({
        left: atEnd ? 0 : track.scrollLeft + stride,
        behavior: reduced.matches ? "auto" : "smooth",
      });
    };

    const stop = () => {
      if (timer) window.clearInterval(timer);
      timer = 0;
    };

    const start = () => {
      stop();
      if (!narrow.matches || reduced.matches) return;
      timer = window.setInterval(advance, STEP_MS);
    };

    /* A swipe or a tap hands control back to the reader for a moment. */
    const pauseForTouch = () => {
      stop();
      if (resumeTimer) window.clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(start, RESUME_AFTER_TOUCH_MS);
    };

    const onVisibility = () => (document.hidden ? stop() : start());

    start();

    track.addEventListener("pointerdown", pauseForTouch);
    track.addEventListener("touchstart", pauseForTouch, { passive: true });
    track.addEventListener("wheel", pauseForTouch, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    narrow.addEventListener("change", start);
    reduced.addEventListener("change", start);

    return () => {
      stop();
      if (resumeTimer) window.clearTimeout(resumeTimer);
      track.removeEventListener("pointerdown", pauseForTouch);
      track.removeEventListener("touchstart", pauseForTouch);
      track.removeEventListener("wheel", pauseForTouch);
      document.removeEventListener("visibilitychange", onVisibility);
      narrow.removeEventListener("change", start);
      reduced.removeEventListener("change", start);
    };
  }, [trackRef, query]);
}
