"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import styles from "./downloads.module.css";

const OPEN_MS = 360;
const CLOSE_MS = 240;

/* Expands a document card into a centred panel, animating out of the card that
   was clicked. The shared-element effect is done with FLIP — measure where the
   card is, draw the panel where it belongs, then transform the panel back onto
   the card and release it — so it needs no animation library. */
export default function DocumentDialog({ entry, icon, onClose }) {
  const panelRef = useRef(null);
  const closeTimer = useRef(null);
  const closingRef = useRef(false);
  const [closing, setClosing] = useState(false);

  const transformFromCard = useCallback(() => {
    const panel = panelRef.current;
    if (!panel || !entry?.rect) return null;
    const to = panel.getBoundingClientRect();
    const from = entry.rect;
    if (!to.width || !to.height) return null;
    const scaleX = from.width / to.width;
    const scaleY = from.height / to.height;
    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    return `translate(${dx}px, ${dy}px) scale(${scaleX}, ${scaleY})`;
  }, [entry]);

  // open: start on the card, then settle into place
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const start = transformFromCard();
    if (!start) return;

    panel.style.transition = "none";
    panel.style.transform = start;
    panel.style.opacity = "0.4";

    const raf = requestAnimationFrame(() => {
      panel.style.transition = `transform ${OPEN_MS}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${OPEN_MS / 2}ms ease-out`;
      panel.style.transform = "none";
      panel.style.opacity = "1";
    });
    return () => cancelAnimationFrame(raf);
  }, [transformFromCard]);

  const requestClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    setClosing(true);

    const panel = panelRef.current;
    const back = transformFromCard();
    if (panel && back) {
      panel.style.transition = `transform ${CLOSE_MS}ms cubic-bezier(0.4, 0, 1, 1), opacity ${CLOSE_MS}ms ease-in`;
      panel.style.transform = back;
      panel.style.opacity = "0";
    }
    closeTimer.current = setTimeout(onClose, CLOSE_MS);
  }, [onClose, transformFromCard]);

  /* Hold the page still, and make sure a pending close timer is only ever
     cleared when the dialog actually goes away — clearing it on any re-render
     would strand the dialog mounted but invisible. */
  useEffect(() => {
    const { overflow, paddingRight } = document.body.style;
    const gutter = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (gutter > 0) document.body.style.paddingRight = `${gutter}px`;

    return () => {
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") requestClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [requestClose]);

  if (!entry) return null;
  const { item, kind } = entry;

  return (
    <div
      className={`${styles.dialogRoot} ${closing ? styles.dialogClosing : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
    >
      <div className={styles.dialogBackdrop} onClick={requestClose} />

      <div className={styles.dialogPanel} ref={panelRef}>
        <button
          type="button"
          className={styles.dialogClose}
          onClick={requestClose}
          aria-label="Close"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        {item.cover ? (
          <img className={styles.dialogCover} src={item.cover} alt="" />
        ) : (
          <div className={styles.dialogCoverPlain} aria-hidden="true">
            <span>OMSONS GERMANY</span>
            <strong>{item.title}</strong>
          </div>
        )}

        <div className={styles.dialogBody}>
          <span className={`${styles.type} ${kind === "Certificate" ? styles.typeGold : ""}`}>{kind}</span>
          <h3>{item.title}</h3>
          <p className={styles.dialogMeta}>{item.meta}</p>
          {item.description && <p className={styles.dialogText}>{item.description}</p>}

          <div className={styles.dialogActions}>
            <Link className={styles.btn} href={item.file}>
              {icon("download")} Download
            </Link>
            <Link className={styles.preview} href={item.file}>
              {icon("preview")} Preview
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
