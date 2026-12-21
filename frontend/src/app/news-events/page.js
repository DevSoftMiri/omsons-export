"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import StorefrontChrome from "@/components/store/StorefrontChrome";
import useAutoSlider from "@/lib/useAutoSlider";
import styles from "./news-events.module.css";

const events = [
  ["[DD]", "[Mon YYYY]", "Exhibition", "[Exhibition name]", "[City, Country]", "[Hall / Stand]", "[DD–DD Month]"],
  ["[DD]", "[Mon YYYY]", "Exhibition", "[Exhibition name]", "[City, Country]", "[Hall / Stand]", "[DD–DD Month]"],
  ["[DD]", "[Mon YYYY]", "Distributor meet", "[Regional distributor meeting]", "[City, Country]", "By invitation", ""],
  ["[DD]", "[Mon YYYY]", "Webinar", "[Webinar: e.g. Choosing the right syringe filter]", "Online", "[Time, time zone]", "Free"],
];

const news = [
  { slug: "digital-certificates", category: "Quality news", title: "Every piece of OMSONS glassware now carries its own digital certificate", text: "OMSONS now prints a unique QR code on every piece of its laboratory glassware, linking each item to its calibration certificate.", date: "[DD Month YYYY]", image: "/event and news/events and news 1.jpg", lead: true },
  { slug: "new-filtration-product", category: "Product launch", title: "[New product name] added to the filtration range", text: "[One or two sentences: what the product is, who it is for, and the main benefit.]", date: "[DD Month YYYY]", image: "/event and news/event and news 2.jpg" },
  { slug: "arablab-event-report", category: "Event report", title: "OMSONS at ARABLAB [Year]: thank you for visiting", text: "[Summary of the exhibition: products shown, visitors met and highlights from the show.]", date: "[DD Month YYYY]", image: "/event and news/event and news 3.jpg" },
  { slug: "knowledge-hub-launch", category: "Company news", title: "New OMSONS Knowledge Hub: free technical guides for laboratories", text: "Practical guides on choosing, using and caring for laboratory glassware, hydrometers, thermometers and filters.", date: "[DD Month YYYY]", image: "/event and news/event and news 4.jpg" },
  { slug: "production-expansion", category: "Company news", title: "[Production expansion / new facility headline]", text: "[One or two sentences on the new capacity, machines or facility.]", date: "[DD Month YYYY]", image: "/event and news/event and news 5.jpg" },
];

function PinIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>;
}

export default function NewsEventsPage() {
  const newsTrackRef = useRef(null);
  const [eventFilter, setEventFilter] = useState("All Events");
  const [meetingOpen, setMeetingOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState("OMSONS Exhibition 2026");
  const [meetingStep, setMeetingStep] = useState(1);
  const openMeeting = (eventName) => { setSelectedEvent(eventName); setMeetingStep(1); setMeetingOpen(true); };
  const [subscribed, setSubscribed] = useState(false);
  const visibleNews = news;

  useEffect(() => { window.scrollTo(0, 0); }, []);

  useAutoSlider(newsTrackRef);

  return <StorefrontChrome wide>
    <main className={styles.page}>
      <section className={styles.hero}><div className={styles.wrap}>
        <span className={styles.kicker}>News &amp; Events</span>
        <h1>Meet OMSONS around the world.</h1>
        <p>Exhibitions where you can meet our team, product launches, and news from our factory and laboratories.</p>
      </div></section>

      <div className={styles.wrap}>
        <section className={styles.nextEvent}>
          <div className={`${styles.imagePanel} ${styles.nextImage}`}><img src="/omsons_news_eventpage hero section.jpg" alt="OMSONS exhibition stand"/><span className={styles.imageBadge}>▣ Upcoming trade show</span></div>
          <div className={styles.nextInfo}>
            <span className={styles.pill}>Next exhibition</span>
            <h2>OMSONS Exhibition 2026</h2>
            <p>Visit our stand to see our laboratory glassware, hydrometers, thermometers and filtration range, and meet our export team to discuss distribution and OEM partnerships.</p>
            <div className={styles.facts}><div><small>Dates</small><b>[DD–DD Month YYYY]</b></div><div><small>Venue</small><b>[Venue, City]</b></div><div><small>Stand</small><b>[Hall X, Stand X]</b></div></div>
            <div className={styles.count}><div><b>–</b><small>Days</small></div><div><b>–</b><small>Hours</small></div><div><b>–</b><small>Min</small></div></div>
            <button type="button" className={styles.primaryButton} onClick={() => openMeeting("OMSONS Exhibition 2026")}>Book a meeting →</button>
          </div>
        </section>

        <section className={styles.section} id="events"><div className={styles.sectionHeader}><div><span className={styles.eyebrow}>Calendar</span><h2>Upcoming events</h2><p>Book a meeting in advance to make sure our team is available for you.</p></div><Link href="/contact" className={styles.outlineButton}>▣&nbsp; Book a video meeting</Link></div>
          <div className={styles.eventTabs}>{["All Events", "Exhibitions", "Distributor Meets"].map(tab => <button key={tab} className={eventFilter === tab ? styles.tabActive : ""} onClick={() => setEventFilter(tab)}>{tab}</button>)}</div>
          <div className={styles.eventList}>{events.filter(([, , type]) => eventFilter === "All Events" || (eventFilter === "Exhibitions" ? type === "Exhibition" : type === "Distributor meet")).map(([day, month, type, title, city, stand, date], index) => <article className={styles.event} key={`${title}-${index}`}><div className={styles.date}><b>{day}</b><span>{month}</span></div><div className={styles.eventDetails}><span className={styles.pill}>{type}</span><h3>{title}</h3><div className={styles.meta}><span><PinIcon/>{city}</span>{stand && <span>▦&nbsp; {stand}</span>}{date && <span>◫&nbsp; {date}</span>}</div></div><div className={styles.eventActions}><button type="button" className={styles.smallButton} onClick={() => openMeeting(title)}>▣&nbsp; Book a meeting</button><button className={styles.calendarButton} type="button">▣&nbsp; Add to calendar</button></div></article>)}</div>
        </section>

        <section className={`${styles.section} ${styles.newsroomSection}`} id="news"><div className={styles.sectionHeader}><div><span className={styles.eyebrow}>Newsroom</span><h2>Latest news</h2><p>Product launches, company updates and quality news.</p></div><button type="button" className={styles.outlineButton}>View all news →</button></div><div className={styles.newsGrid} ref={newsTrackRef}>{visibleNews.map((item) => <Link href={`/news-events/${item.slug}`} className={`${styles.newsCard} ${item.lead ? styles.lead : ""} ${item.slug === "arablab-event-report" || item.slug === "production-expansion" ? styles.imageStory : ""}`} key={item.title}><div className={styles.newsImage}>{item.image && <img src={item.image} alt=""/>}</div><div className={styles.newsText}><div className={styles.newsMeta}><span>{item.category}</span><span>{item.date} · 3 min read</span></div><h3>{item.title}</h3><p>{item.text}</p><span className={styles.readMore}>Read more →</span></div></Link>)}</div></section>

        <section className={styles.section}><div className={styles.sectionHeader}><div><span className={styles.eyebrow}>Past events</span><h2>Where we have been</h2><p>Photos from exhibitions and customer visits.</p></div><button className={styles.outlineButton} type="button">View all photos →</button></div><div className={styles.gallery}><div className={styles.galleryTile}><img src="/omsons_news_eventpage hero section.jpg" alt="OMSONS exhibition stand"/><span><b>Analytica Exhibition Stand</b><small>Munich, Germany · 2026</small></span></div><div className={styles.galleryTile}><img src="/event and news/event and news 2.jpg" alt="OMSONS product showcase"/><span><b>Product Showcase</b><small>Class A Volumetric Range</small></span></div><div className={styles.galleryTile}><img src="/event and news/event and news 3.jpg" alt="OMSONS customer meeting"/><span><b>Customer Meeting</b><small>Distributor &amp; Buyer Connect</small></span></div><div className={styles.galleryTile}><img src="/event and news/event and news 5.jpg" alt="OMSONS laboratory visit"/><span><b>Laboratory Visit</b><small>Quality &amp; Calibration Audit</small></span></div><div className={styles.galleryTile}><img src="/event and news/event and news 3.jpg" alt="OMSONS team"/><span><b>OMSONS Team</b><small>Global Exhibitions &amp; Support</small></span></div></div></section>

        <section className={styles.subscribe}><div><h2>Get OMSONS news first</h2><p>Product launches, exhibition invitations and technical guides, about once a month. Unsubscribe anytime.</p></div>{subscribed ? <strong className={styles.thanks}>Thank you — you’re subscribed.</strong> : <form onSubmit={event => { event.preventDefault(); setSubscribed(true); }}><div className={styles.emailRow}><input type="email" required placeholder="Your business email" aria-label="Business email"/><button className={styles.lightButton}>Subscribe</button></div><label><input type="checkbox" required/> I agree to receive emails from OMSONS and accept the <Link href="/privacy-policy">Privacy Policy</Link>.</label></form>}</section>
      </div>
      {meetingOpen && <div className={styles.modalOverlay} role="dialog" aria-modal="true" aria-labelledby="meeting-title"><div className={styles.meetingModal}><header className={styles.modalHeader}><button type="button" className={styles.closeModal} aria-label="Close" onClick={() => setMeetingOpen(false)}>×</button><span className={styles.kicker}>Book a meeting</span><h2 id="meeting-title">Meet OMSONS at {selectedEvent}</h2><p>[Venue, City] · [Hall / Stand] · [DD–DD Month]</p><div className={styles.modalProgress}><i className={meetingStep >= 1 ? styles.progressOn : ""}/><i className={meetingStep >= 2 ? styles.progressOn : ""}/></div></header>{meetingStep === 1 ? <form className={styles.meetingForm} onSubmit={event => { event.preventDefault(); setMeetingStep(2); }}><div className={styles.formFields}><label>Full name *<input required autoComplete="name" autoFocus/></label><label>Company *<input required autoComplete="organization"/></label><label>Business email *<input required type="email" autoComplete="email"/></label><label>Phone / WhatsApp<input placeholder="+971 ..."/></label><label>Country *<select required defaultValue=""><option value="" disabled>Select country</option><option>India</option><option>Germany</option><option>United Arab Emirates</option><option>Other</option></select></label><label>Event *<select defaultValue={selectedEvent}><option>{selectedEvent}</option></select></label></div><fieldset><legend>I am a *</legend><div className={styles.choiceRow}>{["Distributor / dealer","OEM / private-label buyer","Laboratory / end user","Tender / procurement","Other"].map(role => <label key={role}><input required={role === "Distributor / dealer"} type="radio" name="role"/> {role}</label>)}</div></fieldset><div className={styles.modalFooter}><span>Step 1 of 2 · About you</span><button className={styles.primaryButton}>Continue →</button></div></form> : <form className={styles.meetingForm} onSubmit={event => { event.preventDefault(); setMeetingOpen(false); }}><label>Preferred meeting format<select defaultValue="In person"><option>In person at the exhibition</option><option>Video meeting</option></select></label><label>What would you like to discuss?<textarea required placeholder="Tell us about your products, market or requirements"/></label><label className={styles.checkConsent}><input type="checkbox" required/> I agree that OMSONS may use my details to arrange this meeting.</label><div className={styles.modalFooter}><button type="button" className={styles.outlineButton} onClick={() => setMeetingStep(1)}>← Back</button><button className={styles.primaryButton}>Send request →</button></div></form>}</div></div>}
    </main>
  </StorefrontChrome>;
}
