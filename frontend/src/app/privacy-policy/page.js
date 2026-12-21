 "use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import StorefrontChrome from "@/components/store/StorefrontChrome";
import usePinnedToc from "@/lib/usePinnedToc";
import styles from "./privacy-policy.module.css";
import zoom from "./privacy-policy-zoom.module.css";
import finalSizing from "./privacy-policy-final.module.css";
import heroLayout from "./privacy-policy-hero.module.css";
import heroCards from "./privacy-hero-cards.module.css";
import heroForce from "./privacy-hero-force.module.css";
import imageFix from "./privacy-hero-image.module.css";
import viewport from "./privacy-hero-viewport.module.css";
import reading from "./privacy-reading.module.css";
import redesign from "./privacy-redesign.module.css";
import PrivacySourceContent from "./PrivacySourceContent";

const sections = [
  ["who-we-are", "Who we are"], ["collect-and-why", "What we collect and why"],
  ["sharing", "Who we share it with"], ["transfers", "International transfers"],
  ["retention", "How long we keep it"], ["security", "How we protect it"],
  ["cookies", "Cookies"], ["marketing", "Marketing"], ["rights", "Your rights"],
  ["contact", "Contact and Grievance Officer"], ["other-points", "Other points"],
];

function Icon({ type }) {
  const paths = {
    collect: <><path d="m12 3 8 4-8 4-8-4 8-4Z"/><path d="m4 12 8 4 8-4M4 17l8 4 8-4"/></>,
    use: <><circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.2-1.7l2-1.2-2-3.4-2.1 1a8 8 0 0 0-2.9-1.7L13.5 3h-3l-.3 2a8 8 0 0 0-2.9 1.7l-2.1-1-2 3.4 2 1.2a7 7 0 0 0 0 3.4l-2 1.2 2 3.4 2.1-1a8 8 0 0 0 2.9 1.7l.3 2h3l.3-2a8 8 0 0 0 2.9-1.7l2.1 1 2-3.4-2-1.2c.1-.5.2-1.1.2-1.7Z"/></>,
    choices: <><path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2" fill="white"/><circle cx="15" cy="12" r="2" fill="white"/><circle cx="11" cy="18" r="2" fill="white"/></>,
  };
  return <svg viewBox="0 0 24 24" aria-hidden="true">{paths[type]}</svg>;
}

export default function PrivacyPolicyPage() {
  const [activeSection, setActiveSection] = useState("who-we-are");
  // On a phone the table of contents is pinned under the header, so it starts
  // collapsed; on a desktop it stays open beside the text as before.
  const tocRef = useRef(null);
  const pageRef = useRef(null);
  const isNarrow = () => window.matchMedia("(max-width: 760px)").matches;

  usePinnedToc(tocRef, pageRef);

  useEffect(() => {
    const sectionElements = sections
      .map(([id]) => document.getElementById(id))
      .filter(Boolean);

    const updateActiveSection = () => {
      const readingLine = window.innerWidth <= 760
        ? window.innerHeight * 0.38
        : window.innerHeight * 0.45;
      let current = sectionElements[0]?.id || "who-we-are";

      sectionElements.forEach((section) => {
        if (section.getBoundingClientRect().top <= readingLine) {
          current = section.id;
        }
      });

      setActiveSection(current);
    };

    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);

    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, []);

  useEffect(() => {
    const elements = document.querySelectorAll("[data-privacy-reveal]");
    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("privacyRevealVisible"));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("privacyRevealVisible");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return <StorefrontChrome><div ref={pageRef} className={`${styles.page} ${zoom.page} ${finalSizing.page} ${heroLayout.page} ${heroCards.page} ${heroForce.page} ${imageFix.page} ${viewport.page} ${reading.page} ${redesign.page}`}>
    <section className={styles.hero}>
      <div className={styles.heroCopy}><p className={styles.crumb}><Link href="/">Home</Link><span>/</span> Privacy Policy</p><p className={styles.eyebrow}>LEGAL &amp; TRANSPARENCY</p><h1>Your <span>privacy</span> matters.</h1><p className={styles.lead}>Learn how OMSONS Germany handles personal information when you browse our laboratory products, download resources, or contact our team.</p></div>
      <div className={styles.heroImage}><img src="/heroimages/export1-white.png" alt="OMSONS laboratory glassware" /></div>
    </section>
    <div className={styles.summary}>{[["collect", "What we collect", "Name, company, job title, business email, phone / WhatsApp, address, and enquiry and order details.", "collect-and-why"], ["use", "Why", "To answer enquiries, send quotations and samples, process orders, issue certificates and support distributors.", "collect-and-why"], ["choices", "Who sees it", "OMSONS staff, authorised distributors, and providers such as couriers, banks and IT services.", "sharing"], ["collect", "Where it is stored", "Mainly in India, with safeguards for international transfers.", "transfers"], ["use", "How long", "Only as long as needed for business, legal and tax purposes.", "retention"], ["choices", "Your choices", "See, correct or delete your data, and unsubscribe from marketing at any time.", "rights"]].map(([icon, title, text, id]) => <a href={`#${id}`} data-privacy-reveal className={styles.summaryCard} key={title}><Icon type={icon} /><span><strong>{title}</strong><small>{text}</small></span></a>)}</div>
      <div className={`${styles.content} ${redesign.reading}`}><aside className={`${styles.toc} ${redesign.toc}`}><details className={redesign.tocDetails} ref={tocRef} open><summary className={redesign.tocTitle}>On this page</summary><nav className={redesign.tocNav}>{sections.map(([id, title], i) => <a className={`${redesign.tocLink} ${activeSection === id ? redesign.tocLinkActive : ""}`} href={`#${id}`} aria-current={activeSection === id ? "true" : undefined} key={id} onClick={() => { if (tocRef.current && isNarrow()) tocRef.current.open = false; }}><b className={redesign.tocLinkNumber}>{i + 1}.</b><span>{title}</span></a>)}</nav></details></aside>
      <PrivacySourceContent /><article className={`${styles.policy} ${redesign.policy} ${styles.legacyPolicy}`}>
        <Section id="overview" number="1" title="Overview"><p>This Privacy Policy explains how OMSONS Glassware Pvt. Ltd. ("OMSONS," "we," "us") handles personal information collected through this website and related website enquiries.</p><p>For questions about this policy or your personal information, contact us at <a href="mailto:business@omsonsnsi.com">business@omsonsnsi.com</a> or at Motorstraße 62, 80809 München, Germany.</p></Section>
        <Section id="information" number="2" title="Information we collect"><p>We may collect information you provide when you request a quotation, ask about a product, contact us, apply to become a distributor, download a catalogue or certificate, or submit another website form.</p><ul><li><b>Information you provide:</b> name, company name, email address, phone number and details of your request.</li><li><b>Technical information:</b> IP address, browser type, device information, pages visited and cookie preferences.</li><li><b>Cookies and similar technologies:</b> information used to operate the website and remember your preferences.</li></ul></Section>
        <Section id="use" number="3" title="How we use information"><p>We use information to respond to enquiries, provide product and technical information, process quotation or distributor requests, make requested resources available, operate and secure the website, and meet applicable legal obligations.</p><ul><li>Respond to enquiries and provide product information.</li><li>Process requests such as quotations or catalogue downloads.</li><li>Improve the content, performance and usability of our website.</li><li>Maintain security and comply with applicable requirements.</li></ul></Section>
        <Section id="sharing" number="4" title="Sharing"><p>We may share information with service providers that help us operate the website, manage enquiries, deliver email, or provide requested services. Where relevant to your request, information may also be shared with authorised distributors or group companies. We may disclose information when required by law.</p></Section>
        <Section id="cookies" number="5" title="Cookies"><p>Our website may use cookies needed for its operation and similar technologies to remember preferences and understand how the site is used. You can manage your choices through your browser settings or our <Link href="/cookie-settings">Manage cookie settings</Link> page.</p></Section>
        <Section id="security" number="6" title="Security and retention"><p>We use appropriate technical and organisational measures to protect personal information from unauthorised access, loss, misuse or alteration. We retain information only for as long as necessary for the purpose of the enquiry or as required by applicable law.</p></Section>
        <Section id="rights" number="7" title="Your rights"><p>Depending on the law that applies to you, you may be able to request access to your information, ask us to correct or delete it, withdraw consent where consent applies, or raise a concern about how it is used. Send requests to <a href="mailto:business@omsonsnsi.com">business@omsonsnsi.com</a>. We may need to verify your identity before responding.</p></Section>
        <Section id="contact" number="8" title="Contact"><p>If you have questions about this Privacy Policy or our data practices, please contact us:</p><address><b>OMSONS Glassware Pvt. Ltd.</b><br />Motorstraße 62<br />80809 München, Germany<br /><a href="mailto:business@omsonsnsi.com">business@omsonsnsi.com</a></address><p>We may update this page when our website practices or legal requirements change.</p></Section>
      </article></div>
    <section className={styles.contactBanner}><div><h2>Questions about your data?</h2><p>Contact our team about this Privacy Policy or your personal information.</p></div><Link href="/under-development">Contact us <span>→</span></Link></section>
  </div></StorefrontChrome>;
}

function Section({ id, number, title, children }) {
  return <section data-privacy-reveal className={`${styles.section} ${redesign.section} ${id === "contact" ? redesign.sectionLast : ""}`} id={id}><h2 className={redesign.sectionHeading}><span className={redesign.sectionNumber}>{number}.</span> {title}</h2>{children}</section>;
}
