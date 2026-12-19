"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import StorefrontChrome from "@/components/store/StorefrontChrome";
import { appRoutes } from "@/lib/routes";
import styles from "./about.module.css";

/* Everything below the hero stays hidden until it scrolls into view. */
function useScrollReveal(rootRef) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const nodes = Array.from(root.querySelectorAll("[data-reveal]"));
    if (!nodes.length) return undefined;

    const show = (node) => node.setAttribute("data-reveal", "in");

    if (
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      nodes.forEach(show);
      return undefined;
    }

    // Only now does the CSS hide the sections, so a no-JS visitor sees them all.
    root.setAttribute("data-reveal-ready", "");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          show(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.1 }
    );

    nodes.forEach((node) => observer.observe(node));
    return () => {
      observer.disconnect();
      root.removeAttribute("data-reveal-ready");
    };
  }, [rootRef]);
}

const stats = [
  ["1983", "Founded in Ambala, India"],
  ["40+", "Years of laboratory craftsmanship"],
  ["60+", "Countries served"],
  ["5,000+", "Products in our range"],
];

const milestones = [
  ["1983", "The beginning", "Founded in Ambala, making laboratory glassware, thermometers and hydrometers.", true],
  ["1995", "Going global", "First export shipments and international distribution partners.", false],
  ["2005", "Plasticware and instruments", "Own tool room, moulding and instrument R&D added.", false],
  ["2014", "Filtration", "In-house filter manufacturing and microbiology laboratory.", false],
  ["Today", "Certified on every piece", "QR-linked certificates and a growing global partner network.", true],
];

const steps = [
  ["01", "Melt and form", "Own furnace and expert glass blowers", false],
  ["02", "Grind and finish", "Precision grinding of joints and rims", false],
  ["03", "Mark", "Durable graduations and printing", false],
  ["04", "Calibrate", "Manual and automatic calibration labs", false],
  ["05", "Certify", "A unique QR code on every piece", true],
  ["06", "Ship worldwide", "Export packing for every destination", false],
];

const ranges = [
  {
    title: "Laboratory glassware",
    text: "Borosilicate Glass 3.3, volumetric and general",
    image: "/Top picks section/Glassware.png",
    alt: "OMSONS borosilicate laboratory glassware",
  },
  {
    title: "Hydrometers and thermometers",
    text: "Standard and custom-calibrated",
    image: "/All products images new/Hydrometer_2000x2000.png",
    alt: "OMSONS hydrometer",
  },
  {
    title: "Filtration",
    text: "Syringe, capsule, cartridge and vent filters",
    image: "/Top picks section/Filtration.png",
    alt: "OMSONS filtration products",
  },
  {
    title: "Laboratory plasticware",
    text: "Moulded and printed in-house",
    image: "/header images/Plasticware.png",
    alt: "OMSONS laboratory plasticware",
  },
  {
    title: "Laboratory instruments",
    text: "Water baths and digital instruments",
    image: "/Top picks section/instrument.png",
    alt: "OMSONS laboratory instruments",
  },
  {
    title: "Calibration services",
    text: "Traceable certificates from our own laboratory",
    image: "/omsons-validation-page-2/cr-test.jpg",
    alt: "OMSONS calibration and testing laboratory",
    cover: true,
  },
];

const partners = [
  ["Distributors", "Competitive pricing, territory support, product training and marketing material.", "Become a distributor →", "/distributors", false],
  ["OEM and private label", "Your brand on our products, with custom printing, packaging and specifications.", "Explore OEM →", "/oem", true],
  ["Custom manufacturing", "Special volumes, graduations and calibration temperatures, made to your drawings.", "Send a requirement →", "/under-development", false],
];

export default function AboutPage() {
  const pageRef = useRef(null);
  useScrollReveal(pageRef);

  return (
    <StorefrontChrome>
      <div className={styles.page} ref={pageRef}>
        {/* Hero */}
        <section className={`${styles.wrap} ${styles.hero}`}>
          <div className={`${styles.heroCopy} ${styles.reveal}`}>
            <p className={styles.label}>About OMSONS</p>
            <h1>
              Precision,
              <br />
              <span>made in-house</span>
              <br />
              since 1983.
            </h1>
            <p className={styles.lead}>
              We design, manufacture and calibrate laboratory glassware, measuring instruments and
              filtration products, and deliver them with a certificate on every piece.
            </p>
            <div className={styles.actions}>
              <a className={styles.primary} href="#journey">Our story</a>
              <Link className={styles.secondary} href="/distributors">Partner with us</Link>
            </div>
          </div>
          <div className={styles.heroMedia}>
            <figure className={`${styles.shot} ${styles.shotTall}`}>
              <img src="/omsons-validation-page-2/cr-auto.jpg" alt="OMSONS production line in a controlled manufacturing area" />
              <figcaption>Manufacturing</figcaption>
            </figure>
            <figure className={styles.shot}>
              <img src="/careers-lab.png" alt="OMSONS calibration laboratory" />
              <figcaption>Calibration lab</figcaption>
            </figure>
            <figure className={`${styles.shot} ${styles.shotContain}`}>
              <img src="/heroimages/export1.jpg" alt="OMSONS finished laboratory glassware with QR-coded certificates" />
              <figcaption>Finished products</figcaption>
            </figure>
          </div>

          <a className={styles.scrollCue} href="#journey">
            Scroll
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 5v14M6 13l6 6 6-6" />
            </svg>
          </a>
        </section>

        {/* Stats */}
        <section className={`${styles.wrap} ${styles.stats}`} data-reveal="">
          {stats.map(([value, caption]) => (
            <div className={styles.stat} key={caption}>
              <b>{value}</b>
              <span>{caption}</span>
            </div>
          ))}
        </section>

        {/* Journey */}
        <section className={`${styles.wrap} ${styles.section}`} id="journey" data-reveal="">
          <div className={styles.sectionHeadSplit}>
            <div>
              <p className={styles.label}>Our journey</p>
              <h2 className={styles.title}>
                Four decades of growth,
                <br />
                one standard of <span>precision</span>
              </h2>
            </div>
            <p className={styles.lead}>
              From three product lines in 1983 to a complete laboratory range supplied worldwide.
            </p>
          </div>
          <div className={styles.timeline}>
            <div className={styles.timelineRule} aria-hidden="true" />
            <div className={styles.timelineGrid}>
              {milestones.map(([year, title, text, filled]) => (
                <div className={styles.milestone} key={title}>
                  <div className={`${styles.dot} ${filled ? styles.dotFilled : ""}`} aria-hidden="true" />
                  <div className={styles.milestoneYear}>{year}</div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Process */}
        <section className={styles.processBand}>
          <div className={`${styles.wrap} ${styles.section}`} data-reveal="">
            <div className={styles.sectionHeadCenter}>
              <p className={`${styles.label} ${styles.labelCenter}`}>How we make it</p>
              <h2 className={styles.title}>
                From raw glass to <span>verified certificate</span>
              </h2>
            </div>
            <div className={styles.process}>
              {steps.map(([number, title, text, accent]) => (
                <div className={`${styles.step} ${accent ? styles.stepAccent : ""}`} key={title}>
                  <div className={styles.stepNumber}>{number}</div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* What we make */}
        <section className={`${styles.wrap} ${styles.section}`} data-reveal="">
          <div className={styles.sectionHeadSplit}>
            <div>
              <p className={styles.label}>What we make</p>
              <h2 className={styles.title}>A complete laboratory range</h2>
            </div>
            <Link className={styles.linkMore} href={appRoutes.products}>View all products →</Link>
          </div>
          <div className={styles.tiles}>
            {ranges.map((item) => (
              <Link className={styles.tile} href={appRoutes.products} key={item.title}>
                <div className={`${styles.tileImage} ${item.cover ? styles.tileImageCover : ""}`}>
                  <img src={item.image} alt={item.alt} loading="lazy" />
                </div>
                <div className={styles.tileBody}>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* QR signature */}
        <section className={`${styles.wrap} ${styles.sectionTight}`} data-reveal="">
          <div className={styles.signature}>
            <div>
              <p className={styles.label}>Our signature</p>
              <h2 className={styles.title}>
                Scan any piece.
                <br />
                See its <span>certificate</span>.
              </h2>
              <p className={styles.lead}>
                Every piece of OMSONS glassware carries a unique QR code. One scan opens its
                calibration certificate, on the bench, at goods receipt or during an audit.
              </p>
              <div className={styles.badges}>
                {["ISO", "ASTM", "USP", "Batch traceability"].map((badge) => (
                  <span className={styles.badge} key={badge}>{badge}</span>
                ))}
              </div>
            </div>
            <div className={styles.signatureMedia}>
              <div className={styles.signatureShot}>
                <img src="/omsons-qr-flask.png" alt="OMSONS volumetric flask with a QR-coded calibration certificate" loading="lazy" />
              </div>
              <div className={styles.certCard}>
                <div className={styles.certHead}>OMSONS · Certificate</div>
                <dl className={styles.certBody}>
                  <dt>Product</dt>
                  <dd>Volumetric flask, Class A</dd>
                  <dt>Batch</dt>
                  <dd>AAW8659</dd>
                  <dt>Standard</dt>
                  <dd>ISO 1042</dd>
                </dl>
                <div className={styles.certVerified}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M8 12l3 3 5-6" />
                  </svg>
                  Verified
                </div>
                <div className={styles.certAction}>Download PDF</div>
              </div>
            </div>
          </div>
        </section>

        {/* Partnerships */}
        <section className={`${styles.wrap} ${styles.sectionTight}`} data-reveal="">
          <div className={styles.sectionHeadCenter}>
            <p className={`${styles.label} ${styles.labelCenter}`}>Grow with us</p>
            <h2 className={styles.title}>Partnerships built to last</h2>
          </div>
          <div className={styles.partners}>
            {partners.map(([title, text, action, href, featured]) => (
              <Link className={`${styles.partner} ${featured ? styles.partnerFeatured : ""}`} href={href} key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
                <b>{action}</b>
              </Link>
            ))}
          </div>
        </section>

        {/* Closing CTA */}
        <section className={`${styles.wrap} ${styles.sectionTight}`} data-reveal="">
          <div className={styles.cta}>
            <div>
              <h2>Talk to the people who make it</h2>
              <p>Tell us what your laboratory needs and we will answer with specifications, pricing and lead times.</p>
            </div>
            <div className={styles.actions}>
              <Link className={styles.primary} href="/under-development">Contact sales</Link>
              <Link className={styles.secondary} href={appRoutes.products}>Browse products</Link>
            </div>
          </div>
        </section>
      </div>
    </StorefrontChrome>
  );
}
