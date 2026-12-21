"use client";

import { useEffect } from "react";

/* The legal pages pin their "On this page" list under the site chrome on a
   phone. The chrome is position:fixed, its height changes when the header
   compacts, and on some widths a second fixed bar sits under the header, so
   the offset is measured rather than hard-coded. */

const NARROW = "(max-width: 760px)";

/* A tap on the summary can emit a scroll event on its own (the page reflows
   as the list opens), so the bar only closes once the reader has really
   moved. Without this the list appears not to open at all. */
const SCROLL_CLOSE_DISTANCE = 24;

/* Fixed elements starting within this many pixels of the top of the viewport
   count as site chrome; a nav pinned to the bottom of the screen does not. */
const TOP_CHROME_LIMIT = 200;

function measureChromeHeight() {
  let bottom = 0;

  document.querySelectorAll("header, nav").forEach((element) => {
    if (window.getComputedStyle(element).position !== "fixed") return;
    const rect = element.getBoundingClientRect();
    if (rect.top < -1 || rect.top > TOP_CHROME_LIMIT) return;
    bottom = Math.max(bottom, rect.bottom);
  });

  return Math.round(bottom);
}

/**
 * Pins a <details> table of contents under the site chrome on narrow screens.
 *
 * @param {object} tocRef  ref to the <details> element
 * @param {object} pageRef ref to the page root, which receives --chrome
 */
export default function usePinnedToc(tocRef, pageRef) {
  useEffect(() => {
    const toc = tocRef.current;
    const page = pageRef.current;
    if (!toc) return undefined;

    const isNarrow = () => window.matchMedia(NARROW).matches;

    if (isNarrow()) {
      toc.open = false;
    }

    let frame = 0;
    const syncChromeHeight = () => {
      if (!page) return;
      page.style.setProperty("--chrome", `${measureChromeHeight()}px`);
    };
    const scheduleSync = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        syncChromeHeight();
      });
    };

    syncChromeHeight();

    let openedAtY = window.scrollY;
    const rememberOpenPosition = () => {
      if (toc.open) openedAtY = window.scrollY;
    };

    const closeOnScroll = () => {
      scheduleSync();
      if (!toc.open || !isNarrow()) return;
      if (Math.abs(window.scrollY - openedAtY) < SCROLL_CLOSE_DISTANCE) return;
      toc.open = false;
    };

    const closeOnOutsidePress = (event) => {
      if (!toc.open || !isNarrow()) return;
      if (toc.contains(event.target)) return;
      toc.open = false;
    };

    const header = document.querySelector("header");
    const observer = header ? new ResizeObserver(scheduleSync) : null;
    observer?.observe(header);

    toc.addEventListener("toggle", rememberOpenPosition);
    window.addEventListener("scroll", closeOnScroll, { passive: true });
    window.addEventListener("resize", scheduleSync);
    document.addEventListener("pointerdown", closeOnOutsidePress);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      observer?.disconnect();
      toc.removeEventListener("toggle", rememberOpenPosition);
      window.removeEventListener("scroll", closeOnScroll);
      window.removeEventListener("resize", scheduleSync);
      document.removeEventListener("pointerdown", closeOnOutsidePress);
    };
  }, [tocRef, pageRef]);
}
