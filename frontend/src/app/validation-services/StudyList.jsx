"use client";

import { useEffect, useState } from "react";
import styles from "./validationServices.module.css";

export default function StudyList({ studies }) {
  const [active, setActive] = useState("");

  useEffect(() => {
    let highlightTimer;
    const focusHash = () => {
      const rawHash = window.location.hash.slice(1);
      const slug = rawHash.split("#").filter(Boolean).pop() || "";
      if (rawHash !== slug) {
        const cleanUrl = `${window.location.pathname}${window.location.search}${slug ? `#${slug}` : ""}`;
        window.history.replaceState(null, "", cleanUrl);
      }
      setActive(slug);
      window.clearTimeout(highlightTimer);
      highlightTimer = window.setTimeout(() => setActive(""), 2000);
      if (!slug) return;
      window.setTimeout(() => document.getElementById(slug)?.scrollIntoView({ behavior: "smooth", block: "center" }), 80);
    };
    const handleHashLinkClick = (event) => {
      const link = event.target.closest?.("a[href]");
      if (!link) return;

      const url = new URL(link.href, window.location.href);
      if (url.pathname !== window.location.pathname || !url.hash) return;

      window.setTimeout(focusHash, 0);
    };

    focusHash();
    window.addEventListener("hashchange", focusHash);
    document.addEventListener("click", handleHashLinkClick);
    return () => {
      window.clearTimeout(highlightTimer);
      window.removeEventListener("hashchange", focusHash);
      document.removeEventListener("click", handleHashLinkClick);
    };
  }, []);

  return <div className={styles.list}>{studies.map(([slug, title, image, bullets]) => <article id={slug} key={slug} className={`${styles.card} ${active === slug ? styles.cardActive : ""}`}><img src={`/validation%20section/${encodeURIComponent(image)}`} alt={title} /><div className={styles.cardBody}><h3>{title}</h3><ul>{bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul></div></article>)}</div>;
}
