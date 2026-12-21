"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import StorefrontChrome from "@/components/store/StorefrontChrome";
import DocumentDialog from "./DocumentDialog";
import styles from "./downloads.module.css";

/* Each entry's `file` is the PDF served from /public — swap the placeholder
   route for the real path (e.g. "/downloads/lab-glassware.pdf") as files land. */
const PENDING = "/under-development";

/* The ranges the complete catalogue covers, in megamenu order. */
const productRanges = [
  "Lab Glassware",
  "Lab Instruments",
  "Hydrometers",
  "Metalware",
  "Plasticware",
  "Rubberware",
  "Thermometers",
];

/* The three covers fanned out beside the featured catalogue. */
const fanCovers = [
  { title: "Metalware", cover: "/downloads/metalware.png", position: "fanLeft" },
  { title: "Lab Instruments", cover: "/downloads/instruments.png", position: "fanRight" },
  { title: "Lab Glassware", cover: "/downloads/glassware.png", position: "fanCenter" },
];

const featuredCatalogue = {
  title: "Complete Product Catalogue",
  cover: "/downloads/catalogue-complete.png",
  blurb:
    "The Complete Product Catalogue brings every laboratory range together in a single PDF.",
  chips: ["PDF", "English", `All ${productRanges.length} ranges`],
  file: PENDING,
};

/* `description` is the copy shown when a card is expanded. Placeholder wording —
   review before this page goes live. */
const catalogues = [
  {
    title: "Lab Glassware",
    meta: "PDF · EN",
    cover: "/downloads/glassware.png",
    file: PENDING,
    description:
      "The full borosilicate 3.3 range — volumetric flasks, burettes, pipettes, beakers and cylinders — with capacities, tolerance classes and catalogue numbers for each item.",
  },
  {
    title: "Lab Instruments",
    meta: "PDF · EN",
    cover: "/downloads/instruments.png",
    file: PENDING,
    description:
      "Hot plates, magnetic stirrers, balances and supporting laboratory equipment, listed with specifications and ordering details.",
  },
  {
    title: "Hydrometers",
    meta: "PDF · EN",
    cover: "/downloads/hydrometers.png",
    file: PENDING,
    description:
      "Density, specific gravity and alcoholometer ranges, with scale intervals, reference temperatures and the certificate options available for each.",
  },
  {
    title: "Metalware",
    meta: "PDF · EN",
    cover: "/downloads/metalware.png",
    file: PENDING,
    description:
      "Stands, clamps, racks, tongs, spatulas and stainless steel laboratory accessories, with sizes and catalogue numbers.",
  },
];

/* Certificate descriptions deliberately say what each document is, without
   restating its scope, numbers or dates — those live in the PDF itself.
   Placeholder wording: have QA confirm before this page goes live. */
const certificates = [
  {
    title: "ISO/IEC 17025 Certificate",
    meta: "Calibration laboratory · PDF · EN",
    file: PENDING,
    description:
      "The accreditation certificate for our calibration laboratory. Download it for your supplier file or to attach to an audit record.",
  },
  {
    title: "NABL Certificate",
    meta: "Accredited laboratory · PDF · EN",
    file: PENDING,
    description:
      "Our NABL accreditation certificate, commonly requested during vendor qualification and supplier onboarding.",
  },
  {
    title: "Batch Certificate",
    meta: "Class 'A' batch · PDF · EN",
    file: PENDING,
    description:
      "Batch-level certificate for Class 'A' volumetric glassware, traceable to the batch number marked on the item.",
  },
  {
    title: "Work Certificate",
    meta: "Product work · PDF · EN",
    file: PENDING,
    description:
      "Work certificate covering the product as supplied, for records that call for documentation at item level.",
  },
  {
    title: "Calibration Certificate",
    meta: "Glassware calibration · PDF · EN",
    file: PENDING,
    description:
      "Calibration certificate for volumetric glassware, reporting measured capacity against the nominal value with the associated uncertainty.",
  },
  {
    title: "Quality Certificate",
    meta: "Quality assurance · PDF · EN",
    file: PENDING,
    description:
      "Quality assurance certificate covering our manufacturing and inspection process.",
  },
  {
    title: "ISI Certificate",
    meta: "ISI mark · PDF · EN",
    file: PENDING,
    description:
      "ISI mark certification for the product ranges it applies to.",
  },
  {
    title: "Membership Certificate",
    meta: "Membership · PDF · EN",
    file: PENDING,
    description:
      "Membership certificate for the trade and standards bodies we belong to.",
  },
];

const brochures = [
  { title: "Company Brochure", meta: "Company overview · PDF · EN", cover: "/downloads/catalogue-complete.png", file: PENDING,
    description: "Who we are, what we manufacture and the markets we supply — a short introduction to OMSONS for new customers and partners." },
  { title: "Lab Glassware", meta: "Glassware range · PDF · EN", cover: "/downloads/glassware.png", file: PENDING,
    description: "A visual overview of the borosilicate glassware range, grouped by product family." },
  { title: "Lab Instruments", meta: "Instruments range · PDF · EN", cover: "/downloads/instruments.png", file: PENDING,
    description: "An overview of our instrument range and the applications each piece is typically used for." },
  { title: "Hydrometers", meta: "Hydrometers range · PDF · EN", cover: "/downloads/hydrometers.png", file: PENDING,
    description: "Our hydrometer and alcoholometer range at a glance, with the scales and ranges available." },
  { title: "Metalware", meta: "Metalware range · PDF · EN", cover: "/downloads/metalware.png", file: PENDING,
    description: "Stainless steel laboratory accessories at a glance — stands, racks, clamps and handling tools." },
  { title: "Filters & Membrane", meta: "Filters range · PDF · EN", file: PENDING,
    description: "Syringe, capsule and cartridge filters, with the membrane materials and pore sizes available for each format." },
  { title: "Plasticware", meta: "Plasticware range · PDF · EN", file: PENDING,
    description: "Our laboratory plasticware range, with the materials and capacities offered." },
  { title: "Thermometers", meta: "Thermometers range · PDF · EN", file: PENDING,
    description: "Liquid-in-glass and digital thermometers across our range, with scales and immersion types." },
];

/* Matches .stickyBar's top offset: the compact megamenu sits at 52px and is 40px tall. */
const STICKY_OFFSET = 92;

/* Stroke icons in the same style as the knowledge hub's tile icons. */
function Icon({ name }) {
  const paths = {
    download: "M12 3v12m0 0l-4.5-4.5M12 15l4.5-4.5M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2",
    preview: "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z",
  };
  return (
    <svg
      className={styles.icon}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
      {name === "preview" && <circle cx="12" cy="12" r="3" />}
    </svg>
  );
}

function matches(item, kind, query) {
  if (!query) return true;
  return `${item.title} ${item.meta ?? ""} ${kind}`.toLowerCase().includes(query);
}

export default function DownloadsPage() {
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();

  const results = useMemo(() => {
    const shownCatalogues = catalogues.filter((item) => matches(item, "catalogue", term));
    const shownFeatured = matches(featuredCatalogue, "catalogue featured", term);
    return {
      featured: shownFeatured,
      catalogues: shownCatalogues,
      certificates: certificates.filter((item) => matches(item, "certificate", term)),
      brochures: brochures.filter((item) => matches(item, "brochure", term)),
      catalogueCount: shownCatalogues.length + (shownFeatured ? 1 : 0),
    };
  }, [term]);

  const total = results.catalogueCount + results.certificates.length + results.brochures.length;

  const sections = useMemo(
    () => [
      { id: "catalogues", num: "01", label: "Catalogues", count: results.catalogueCount },
      { id: "certificates", num: "02", label: "Certificates", count: results.certificates.length },
      { id: "brochures", num: "03", label: "Brochures", count: results.brochures.length },
    ],
    [results],
  );

  const [activeId, setActiveId] = useState("");

  useEffect(() => {
    const ids = sections.filter((section) => section.count > 0).map((section) => section.id);

    const syncActiveSection = () => {
      let current = "";
      for (const id of ids) {
        const node = document.getElementById(id);
        // the section owns the bar once its top passes just under the sticky offset
        if (node && node.getBoundingClientRect().top <= STICKY_OFFSET + 8) current = id;
      }
      setActiveId(current);
    };

    syncActiveSection();
    window.addEventListener("scroll", syncActiveSection, { passive: true });
    window.addEventListener("resize", syncActiveSection);
    return () => {
      window.removeEventListener("scroll", syncActiveSection);
      window.removeEventListener("resize", syncActiveSection);
    };
  }, [sections]);

  /* Which card is expanded, plus where it sat on screen so the panel can
     animate out of it. */
  const [expanded, setExpanded] = useState(null);

  const openCard = (item, kind) => (event) => {
    const card = event.currentTarget;
    setExpanded({ item, kind, rect: card.getBoundingClientRect() });
  };

  const openCardByKey = (item, kind) => (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    const card = event.currentTarget;
    setExpanded({ item, kind, rect: card.getBoundingClientRect() });
  };

  /* Action links inside a card must not also expand it. */
  const stopCardOpen = (event) => event.stopPropagation();

  const activeSection = sections.find((section) => section.id === activeId);

  return (
    <StorefrontChrome wide>
      <div className={styles.page}>
        <section className={`${styles.bleed} ${styles.hero}`}>
          <div className={styles.wrap}>
            <div className={styles.heroGrid}>
              <div>
                <p className={styles.eyebrow}>OMSONS Germany · Download Centre</p>
                <h1>
                  Every document,
                  <br />
                  <span className={styles.accent}>beautifully</span> in one place.
                </h1>
                <p className={styles.lede}>
                  Catalogues first, then our certificates, and brochures last — search the
                  library or jump straight to a section.
                </p>

                <form className={styles.docSearch} onSubmit={(event) => event.preventDefault()} role="search">
                  <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search catalogues, certificates, brochures..."
                    aria-label="Search documents"
                  />
                  <button type="button" className={styles.clearSearch} onClick={() => setQuery("")}>
                    {term ? "Clear" : "Search"}
                  </button>
                </form>

                <div className={styles.jump}>
                  <a href="#catalogues">
                    <span className={styles.jumpNum}>01</span> Catalogues{" "}
                    <span className={styles.jumpCount}>{results.catalogueCount} files</span>
                  </a>
                  <a href="#certificates">
                    <span className={styles.jumpNum}>02</span> Certificates{" "}
                    <span className={styles.jumpCount}>{results.certificates.length} files</span>
                  </a>
                  <a href="#brochures">
                    <span className={styles.jumpNum}>03</span> Brochures{" "}
                    <span className={styles.jumpCount}>{results.brochures.length} files</span>
                  </a>
                </div>
              </div>

              <div className={styles.heroArt}>
                <span className={`${styles.ring} ${styles.ringOne}`} />
                <span className={`${styles.ring} ${styles.ringTwo}`} />
                <img className={styles.arch} src="/downloads/glassware.png" alt="OMSONS laboratory glassware" />
                <div className={styles.floatCard}>
                  <img src="/downloads/catalogue-complete.png" alt="" />
                  <div>
                    <b>Complete Product Catalogue</b>
                    <span>PDF · EN · Featured</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {total > 0 && (
          <div className={`${styles.bleed} ${styles.stickyBar}`}>
            <div className={styles.wrap}>
              <nav className={styles.stickyBarInner} aria-label="Document sections">
                {sections
                  .filter((section) => section.count > 0)
                  .map((section) => (
                    <a
                      key={section.id}
                      href={`#${section.id}`}
                      className={`${styles.stickyLink} ${activeId === section.id ? styles.stickyLinkActive : ""}`}
                      aria-current={activeId === section.id ? "true" : undefined}
                    >
                      <span className={styles.stickyNum}>{section.num}</span>
                      <span>{section.label}</span>
                    </a>
                  ))}
                {activeSection && (
                  <span className={styles.stickyCount}>{activeSection.count} files</span>
                )}
              </nav>
            </div>
          </div>
        )}

        <div className={styles.wrap}>
          {total === 0 && (
            <p className={styles.noResults}>
              No documents match <b>&ldquo;{query.trim()}&rdquo;</b>. Try a product range, or
              clear the search to see the full library.
            </p>
          )}

          {/* 01 — Catalogues */}
          {results.catalogueCount > 0 && (
          <section className={styles.section} id="catalogues">
            <div className={styles.sectionHead}>
              <span className={styles.ghost}>01</span>
              <div className={styles.titles}>
                <p className={styles.eyebrow}>Start here</p>
                <h2>
                  Our <span className={styles.accent}>Catalogues</span>
                </h2>
                <p>The complete range, and one catalogue for every category.</p>
              </div>
              <span className={styles.countChip}>{results.catalogueCount} files</span>
            </div>
            <div className={styles.rule} />

            {results.featured && (
              <article className={styles.featured}>
                <div className={styles.featuredInner}>
                  <div className={styles.featuredCopy}>
                    <p className={styles.type}>Featured · Catalogue</p>
                    <h3>
                      One catalogue.
                      <br />
                      <span className={styles.accent}>Every range.</span>
                    </h3>
                    <p>{featuredCatalogue.blurb}</p>
                    <div className={styles.chips}>
                      {featuredCatalogue.chips.map((chip) => (
                        <span key={chip}>{chip}</span>
                      ))}
                    </div>
                    <div className={styles.featuredActions}>
                      <Link className={styles.btn} href={featuredCatalogue.file}>
                        <Icon name="download" /> Download PDF
                      </Link>
                      <Link className={styles.preview} href={featuredCatalogue.file}>
                        Preview
                      </Link>
                    </div>
                  </div>

                  <div className={styles.fan} aria-hidden="true">
                    {fanCovers.map((item) => (
                      <div className={`${styles.fanCard} ${styles[item.position]}`} key={item.title}>
                        <img src={item.cover} alt="" />
                        <div className={styles.fanLabel}>
                          <span>OMSONS GERMANY</span>
                          <strong>{item.title}</strong>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className={styles.featuredStrip}>
                  {productRanges.map((range) => (
                    <span key={range}>{range}</span>
                  ))}
                </div>
              </article>
            )}

            {results.catalogues.length > 0 && (
              <div className={styles.grid4}>
                {results.catalogues.map((item) => (
                  <article
                    className={`${styles.card} ${styles.resource} ${styles.cardClickable}`}
                    key={item.title}
                    role="button"
                    tabIndex={0}
                    onClick={openCard(item, "Catalogue")}
                    onKeyDown={openCardByKey(item, "Catalogue")}
                  >
                    <div className={styles.cover}>
                      <img src={item.cover} alt="" />
                      <span className={styles.badge}>PDF</span>
                    </div>
                    <span className={styles.type}>Catalogue</span>
                    <h3>{item.title}</h3>
                    <span className={styles.meta}>{item.meta}</span>
                    <Link className={styles.btnOutline} href={item.file} onClick={stopCardOpen}>
                      <Icon name="download" /> Download PDF
                    </Link>
                  </article>
                ))}
              </div>
            )}
          </section>
          )}
        </div>

        {/* 02 — Certificates */}
        {results.certificates.length > 0 && (
          <div className={`${styles.bleed} ${styles.certBand}`}>
            <div className={styles.wrap}>
              <section className={styles.section} id="certificates">
                <div className={styles.sectionHead}>
                  <span className={styles.ghost}>02</span>
                  <div className={styles.titles}>
                    <p className={styles.eyebrow}>Trust &amp; compliance</p>
                    <h2>
                      Our <span className={styles.accent}>Certificates</span>
                    </h2>
                    <p>Accreditations and quality certificates, ready for your records.</p>
                  </div>
                  <span className={styles.countChip}>{results.certificates.length} files</span>
                </div>
                <div className={styles.rule} />

                <div className={styles.grid4}>
                  {results.certificates.map((item) => (
                    <article
                      className={`${styles.card} ${styles.cert} ${styles.cardClickable}`}
                      key={item.title}
                      role="button"
                      tabIndex={0}
                      onClick={openCard(item, "Certificate")}
                      onKeyDown={openCardByKey(item, "Certificate")}
                    >
                      <div className={styles.miniCert} aria-hidden="true">
                        <div className={styles.certBrand}>OMSONS GERMANY</div>
                        <div className={styles.certTitle}>Certificate</div>
                        <div className={styles.certLine} />
                        <div className={`${styles.certLine} ${styles.certLineShort}`} />
                        <div className={styles.seal}>★</div>
                      </div>
                      <span className={`${styles.type} ${styles.typeGold}`}>Certificate</span>
                      <h3>{item.title}</h3>
                      <span className={styles.meta}>{item.meta}</span>
                      <div className={styles.actions}>
                        <Link className={styles.btn} href={item.file} onClick={stopCardOpen}>
                          <Icon name="download" /> Download
                        </Link>
                        <Link className={styles.preview} href={item.file} onClick={stopCardOpen}>
                          <Icon name="preview" /> Preview
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            </div>
          </div>
        )}

        <div className={styles.wrap}>
          {/* 03 — Brochures */}
          {results.brochures.length > 0 && (
          <section className={styles.section} id="brochures">
            <div className={styles.sectionHead}>
              <span className={styles.ghost}>03</span>
              <div className={styles.titles}>
                <p className={styles.eyebrow}>Explore the ranges</p>
                <h2>
                  Our <span className={styles.accent}>Brochures</span>
                </h2>
                <p>One brochure for the company, and one for every product range.</p>
              </div>
              <span className={styles.countChip}>{results.brochures.length} files</span>
            </div>
            <div className={styles.rule} />

            <div className={styles.grid4}>
              {results.brochures.map((item) => (
                <article
                  className={`${styles.card} ${styles.bro} ${styles.cardClickable}`}
                  key={item.title}
                  role="button"
                  tabIndex={0}
                  onClick={openCard(item, "Brochure")}
                  onKeyDown={openCardByKey(item, "Brochure")}
                >
                  {item.cover ? (
                    <div className={styles.mag}>
                      <img src={item.cover} alt="" />
                      <span className={styles.badge}>PDF</span>
                      <div className={styles.magLabel}>
                        <span>OMSONS GERMANY</span>
                        <strong>{item.title}</strong>
                      </div>
                    </div>
                  ) : (
                    <div className={`${styles.mag} ${styles.magText}`}>
                      <span className={styles.badge}>PDF</span>
                      <span className={styles.magBrand}>OMSONS GERMANY</span>
                      <strong>{item.title}</strong>
                      <em>Brochure</em>
                    </div>
                  )}
                  <span className={styles.type}>Brochure</span>
                  <h3>{item.title} Brochure</h3>
                  <span className={styles.meta}>{item.meta}</span>
                  <div className={styles.actions}>
                    <Link className={styles.btn} href={item.file} onClick={stopCardOpen}>
                      <Icon name="download" /> Download
                    </Link>
                    <Link className={styles.preview} href={item.file} onClick={stopCardOpen}>
                      <Icon name="preview" /> Preview
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </section>
          )}

          <div className={styles.cta}>
            <div>
              <h3>
                Can&apos;t find a document? <span className={styles.accent}>Ask us.</span>
              </h3>
              <p>Tell us the catalogue, certificate or brochure you need and we will send it to you.</p>
            </div>
            <Link className={styles.btnWhite} href="/contact">
              Contact Us →
            </Link>
          </div>
        </div>
      </div>

      {expanded && (
        <DocumentDialog
          entry={expanded}
          icon={(name) => <Icon name={name} />}
          onClose={() => setExpanded(null)}
        />
      )}
    </StorefrontChrome>
  );
}
