"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { footerColumns } from "@/components/landing/landingData";
import HomeNavbar from "@/components/landing/HomeNavbar";
import SearchAutocomplete from "./SearchAutocomplete";
import { appRoutes } from "@/lib/routes";
import styles from "./StorefrontChrome.module.css";
import Footer from "@/components/landing/Footer";

export default function StorefrontChrome({ children, wide = false, navbars = [], categories = [] }) {
  const [isCompact, setIsCompact] = useState(false);

  useEffect(() => {
    const updateHeader = () => setIsCompact(window.scrollY > 40);
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
    return () => window.removeEventListener("scroll", updateHeader);
  }, []);

  return (
    <div className={styles.shell}>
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
            <Link href="/distributors" className={styles.distributorButton}><img src="/omsons_header_icons/become-distributor-blue.svg" alt="" />Become a Distributor</Link>
            <Link href="/downloads" className={styles.certificateButton}><img src="/omsons_header_icons/download-certificate-blue.svg" alt="" />Downloads</Link>
          </div>
          <div className={styles.inlineGlassNav}>
            <div className={styles.inlineGlassPrimary}>
              <Link href="#">Knowledge Hub</Link>
              <Link href="/about">About Us</Link>
              <Link href="#">News &amp; Events</Link>
              <Link href="/under-development">Careers</Link>
              <Link href="/under-development">Contact Us</Link>
            </div>
            <div className={styles.inlineGlassActions}>
              <Link href="#" className={styles.inlineDistributor}>Become a Distributor</Link>
              <Link href="/downloads">⇩ Download Certificate</Link>
              <Link href="#">♧ Distributors</Link>
              <Link href="#" className={styles.inlineDealer}>♢ Join as Dealer ›</Link>
            </div>
          </div>
          {/*
            <select className={styles.searchSelect} name="searchType" defaultValue="all" aria-label="Search in">
              <option value="all">All</option>
              <option value="products">Products</option>
              <option value="categories">Categories</option>
            </select>
            <input
              className={styles.searchInput}
              name="search"
              placeholder="Search by name, SKU, category, or specs..."
              aria-label="Search products and categories"
            />
            <button type="submit" className={styles.searchButton} aria-label="Search">
              🔎
            </button>
          </form>*/}

        </div>
      </header>

      <HomeNavbar compact={isCompact} hideGlassUtility navbars={navbars} categories={categories} />

      <main className={styles.main}>
        <div className={`${styles.container} ${wide ? styles.wideContainer : ""}`}>{children}</div>
      </main>

      <Footer />    </div>
  );
}

