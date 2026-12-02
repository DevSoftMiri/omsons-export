"use client";

import { useEffect, useState } from "react";
import styles from "./validationServices.module.css";

export default function StudyList({ studies }) {
  const [active, setActive] = useState("");
  const [visibleCards, setVisibleCards] = useState(() => new Set());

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

  useEffect(() => {
    const cards = Array.from(document.querySelectorAll("[data-study-card]"));
    if (!cards.length || !("IntersectionObserver" in window)) {
      setVisibleCards(new Set(cards.map((card) => card.id)));
      return undefined;
    }

    const observer = new IntersectionObserver((entries) => {
      setVisibleCards((current) => {
        const next = new Set(current);
        entries.forEach((entry) => {
          if (entry.isIntersecting) next.add(entry.target.id);
        });
        return next;
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [studies]);

  return <div className={styles.list}>{studies.map(([slug, title, image, bullets], index) => <article id={slug} data-study-card key={slug} style={{ "--reveal-delay": `${index * 70}ms` }} className={`${styles.card} ${visibleCards.has(slug) ? styles.cardVisible : ""} ${active === slug ? styles.cardActive : ""}`}><img src={`/validation%20section/${encodeURIComponent(image)}`} alt={title} /><div className={styles.cardBody}><h3>{title}</h3><ul>{bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul></div></article>)}</div>;
}
