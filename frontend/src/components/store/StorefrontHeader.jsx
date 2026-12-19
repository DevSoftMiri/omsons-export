"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import SearchAutocomplete from "./SearchAutocomplete";
import HomeNavbar from "@/components/landing/HomeNavbar";
import { appRoutes } from "@/lib/routes";
import styles from "./StorefrontChrome.module.css";

export default function StorefrontHeader({ navbars = [], categories = [] }) {
  const [isCompact, setIsCompact] = useState(false);

  useEffect(() => {
    const updateHeader = () => setIsCompact(window.scrollY > 40);
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
    return () => window.removeEventListener("scroll", updateHeader);
  }, []);

  return (
    <>
      <div className={`${styles.topBar} ${isCompact ? styles.topBarHidden : ""}`}>
        <nav className={styles.topLinks} aria-label="Utility navigation">
          <Link href="#"><img className={styles.topLinkIcon} src="/omsons_header_icons/knowledge-hub-white.svg" alt="" />Knowledge Hub</Link>
          <Link href="/about"><img className={styles.topLinkIcon} src="/omsons_header_icons/about-us-white.svg" alt="" />About Us</Link>
          <Link href="#"><img className={styles.topLinkIcon} src="/omsons_header_icons/news-events-white.svg" alt="" />News &amp; Events</Link>
          <Link href="/under-development"><img className={styles.topLinkIcon} src="/omsons_header_icons/careers-white.svg" alt="" />Careers</Link>
          <Link href="/under-development"><img className={styles.topLinkIcon} src="/omsons_header_icons/contact-us-white.svg" alt="" />Contact Us</Link>
        </nav>
      </div>
      <header className={`${styles.siteHeader} ${isCompact ? styles.compactHeader : ""}`}>
        <div className={styles.headerInner}>
        <a href={appRoutes.home} className={styles.logo}>
          <img src="/omsons-germany-logo.png" alt="OMSONS" />
        </a>
        <SearchAutocomplete
          shellClassName={styles.searchShell}
          selectClassName={styles.searchSelect}
          inputClassName={styles.searchInput}
          buttonClassName={styles.searchButton}
        />
        <div className={styles.headerActionsNew}>
          <Link href="/oem" className={styles.oemButton}>OEM</Link>
          <Link href="#" className={styles.distributorButton}><img src="/omsons_header_icons/become-distributor-blue.svg" alt="" />Become a Distributor</Link>
          <Link href="/under-development" className={styles.certificateButton}><img src="/omsons_header_icons/download-certificate-blue.svg" alt="" />Downloads</Link>
        </div>
      </div>
      </header>
      <HomeNavbar compact={isCompact} hideGlassUtility navbars={navbars} categories={categories} />
    </>
  );
}
