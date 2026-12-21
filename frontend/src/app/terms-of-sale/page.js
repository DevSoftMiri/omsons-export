 "use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import StorefrontChrome from "@/components/store/StorefrontChrome";
import usePinnedToc from "@/lib/usePinnedToc";
import styles from "./terms-of-sale.module.css";
import heroCards from "./terms-hero-cards.module.css";
import heroForce from "./terms-hero-force.module.css";
import imageFix from "./terms-hero-image.module.css";
import viewport from "./terms-hero-viewport.module.css";
import redesign from "./terms-redesign.module.css";
import TermsSourceContent from "./TermsSourceContent";

const sections = ["Scope", "Quotations and orders", "Prices", "Payment", "Delivery and risk", "Title", "Packing and documents", "Inspection and claims", "Warranty", "Returns", "Limitation of liability", "Use of products", "OEM and custom orders", "Compliance", "Force majeure", "Governing law and disputes", "General"];
const ids = ["scope", "quotations-and-orders", "prices", "payment", "delivery-and-risk", "title", "packing-and-documents", "inspection-and-claims", "warranty", "returns", "limitation", "use-of-products", "oem-custom", "compliance", "force-majeure", "governing-law", "general"];
function Icon({ type }) { return <svg viewBox="0 0 24 24" aria-hidden="true">{type === "doc" ? <><path d="M6 3h9l3 3v15H6z"/><path d="M15 3v4h4M9 12h6M9 16h6"/></> : type === "truck" ? <><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/></> : <><path d="m12 3 2.6 5.3 5.9.9-4.3 4.2 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.2 5.9-.9L12 3Z"/><path d="M8 21h8"/></>}</svg>; }
function Section({ id, index, title, children }) { return <section data-terms-reveal className={`${styles.section} ${redesign.section}`} id={id}><h2><span>{index}.</span>{title}</h2>{children}</section>; }

export default function TermsOfSalePage() {
  const [activeSection, setActiveSection] = useState("scope");
  // On a phone the table of contents is pinned under the header, so it starts
  // collapsed; on a desktop it stays open beside the text as before.
  const tocRef = useRef(null);
  const pageRef = useRef(null);
  const isNarrow = () => window.matchMedia("(max-width: 760px)").matches;

  usePinnedToc(tocRef, pageRef);

  useEffect(() => {
    const elements = ids.map((id) => document.getElementById(id)).filter(Boolean);
    const updateActive = () => {
      const readingLine = window.innerWidth <= 760 ? 112 : Math.max(174, Math.min(window.innerHeight * 0.22, 210));
      let current = "scope";
      elements.forEach((element) => {
        if (element.getBoundingClientRect().top <= readingLine + 36) current = element.id;
      });
      setActiveSection(current);
    };
    updateActive();
    window.addEventListener("scroll", updateActive, { passive: true });
    window.addEventListener("resize", updateActive);
    return () => {
      window.removeEventListener("scroll", updateActive);
      window.removeEventListener("resize", updateActive);
    };
  }, []);

  useEffect(() => {
    const elements = document.querySelectorAll("[data-terms-reveal]");
    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("termsRevealVisible"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("termsRevealVisible");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return <StorefrontChrome><main ref={pageRef} className={`${styles.page} ${heroCards.page} ${heroForce.page} ${imageFix.page} ${viewport.page} ${redesign.page}`}>
  <section className={styles.hero}><div className={styles.heroCopy}><p className={styles.crumb}><Link href="/">Home</Link><span>/</span>Terms of Sale</p><p className={styles.eyebrow}>LEGAL</p><h1>General Terms and<br /><span>Conditions of Sale</span></h1><p className={styles.lead}>These terms apply to every export quotation, proforma invoice and order for OMSONS products. Please read them before placing an order.</p></div><div className={styles.heroImage}><img src="/heroimages/export1-white.png" alt="OMSONS laboratory glassware" /></div></section>
  <div className={`${styles.quickLinks} ${redesign.quickLinks}`}><a data-terms-reveal href="#delivery-and-risk"><span><b>DELIVERY</b><strong>EXW / FCA</strong><small>Incoterms® 2020, factory in India</small></span></a><a data-terms-reveal href="#payment"><span><b>PAYMENT</b><strong>Advance or LC</strong><small>Credit for approved distributors only</small></span></a><a data-terms-reveal href="#inspection-and-claims"><span><b>CLAIMS</b><strong>14 days</strong><small>From delivery, in writing with photos</small></span></a><a data-terms-reveal href="#governing-law"><span><b>LAW</b><strong>India</strong><small>Arbitration seated in Ambala</small></span></a></div>
  <div className={`${styles.layout} ${redesign.layout}`}><aside className={`${styles.toc} ${redesign.toc}`}><details ref={tocRef} open><summary>On this page</summary><nav>{sections.map((title, i) => <a href={`#${ids[i]}`} aria-current={activeSection === ids[i] ? "true" : undefined} className={activeSection === ids[i] ? redesign.activeLink : ""} key={title} onClick={() => { if (tocRef.current && isNarrow()) tocRef.current.open = false; }}><b>{i + 1}.</b><span>{title}</span></a>)}</nav></details></aside><TermsSourceContent /><article className={`${styles.document} ${redesign.document} ${styles.legacyDocument}`}>
    <p className={styles.notice}>These Terms of Sale are a draft for website review. Confirm the selling entity, effective date, payment terms, return conditions, warranty coverage and governing law before publication.</p>
    <Section id="scope" index="1" title="Scope"><p>These draft Terms of Sale apply to quotations, orders and product support supplied by <strong>[registered selling entity]</strong> through the OMSONS Germany website or by agreement with a customer.</p></Section>
    <Section id="quotations-and-orders" index="2" title="Quotations and orders"><p>Quotations are provided for the period stated in the quotation and are subject to product availability. An order becomes binding when accepted in writing by OMSONS. Product specifications, quantities, delivery requirements and any approved changes should be recorded in the order confirmation.</p></Section>
    <Section id="prices-and-payment" index="3" title="Prices and payment"><p>Prices, taxes, shipping charges and payment timing will be stated in the applicable quotation or order confirmation. <strong>[Confirm accepted currencies, payment terms, deposits and late-payment rules before publishing.]</strong></p></Section>
    <Section id="shipping-and-delivery" index="4" title="Shipping and delivery"><p>Delivery dates are estimates unless expressly confirmed as binding. The quotation or order confirmation should identify the delivery address, shipping method, applicable Incoterms and when risk transfers. Customers should promptly inspect deliveries on arrival.</p></Section>
    <Section id="damaged-or-missing-items" index="5" title="Damaged or missing items"><p>Customers should notify OMSONS promptly of visible damage, shortages or incorrect items and retain the packaging and delivery documentation. <strong>[Confirm the reporting deadline and evidence required.]</strong></p></Section>
    <Section id="returns-and-cancellations" index="6" title="Returns and cancellations"><p>Returns and cancellations require prior written approval. Customised, printed, calibrated or specially sourced products may be non-returnable. <strong>[Confirm return windows, restocking charges and the approved returns process.]</strong></p></Section>
    <Section id="warranty-and-product-use" index="7" title="Warranty and product use"><p>Products should be used, installed and maintained in accordance with their instructions and intended laboratory application. <strong>[Confirm the warranty period, exclusions and remedy available for verified defects.]</strong> Customers remain responsible for checking suitability for their intended use.</p></Section>
    <Section id="liability-and-disputes" index="8" title="Liability and disputes"><p><strong>[Confirm any liability limits, governing law, jurisdiction and dispute-resolution process before publication.]</strong> Nothing in these Terms limits rights that cannot lawfully be limited.</p></Section>
  </article></div>
  <section className={styles.contactBanner}><div><h2>Questions about your order?</h2><p>Contact our sales team about a quotation, order or delivery.</p></div><Link href="/under-development">Contact sales <span>→</span></Link></section>
</main></StorefrontChrome>; }
