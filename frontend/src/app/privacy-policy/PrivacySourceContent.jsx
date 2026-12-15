import Link from "next/link";
import styles from "./privacy-policy.module.css";
import redesign from "./privacy-redesign.module.css";

const rows = [
  ["Enquiry or quotation request", "Name, company, job title, email, phone, country and requirement", "Reply with quotations, catalogues and data sheets"],
  ["Sample request", "The above plus delivery address", "Dispatch samples and follow up"],
  ["Distributor or OEM application", "Company profile, territory and trade references", "Assess and manage the partnership"],
  ["Placing an order", "Order, shipping, invoice, payment and import details", "Process orders, export documents, shipping and payment"],
  ["Scanning a product QR code", "Batch or certificate number, IP address and scan time", "Show the certificate and keep the service secure"],
  ["Visiting this website", "IP address, browser, device and pages visited", "Run, secure and improve the website"],
  ["Exhibitions, WhatsApp or email", "Business card details, messages and meeting notes", "Follow up on your interest"],
  ["Subscribing to updates", "Name, email and preferences", "Send product news and invitations"],
];

function Section({ id, number, title, children }) {
  return <section data-privacy-reveal className={`${styles.section} ${redesign.section}`} id={id}><h2 className={redesign.sectionHeading}><span className={redesign.sectionNumber}>{number}.</span> {title}</h2>{children}</section>;
}

export default function PrivacySourceContent() {
  return <article className={`${styles.policy} ${redesign.policy}`}>
    <Section id="who-we-are" number="1" title="Who we are"><p>Omsons Glassware Pvt. Ltd. ("OMSONS", "we") manufactures laboratory glassware, hydrometers, thermometers, filtration products, plasticware and laboratory instruments, and supplies customers and distributors worldwide.</p><p>This policy applies to this website and to personal data of customers, distributors, suppliers and visitors in our export business. Most data we hold is business contact data.</p></Section>
    <Section id="collect-and-why" number="2" title="What we collect and why"><p>We collect only the information needed to serve you.</p><div className={styles.privacyTableWrap}><table className={styles.privacyTable}><thead><tr><th>Situation</th><th>Data we collect</th><th>What we use it for</th></tr></thead><tbody>{rows.map(([s, d, u]) => <tr key={s}><td>{s}</td><td>{d}</td><td>{u}</td></tr>)}</tbody></table></div><p>We use this data on the basis of consent, to perform a contract, meet legal duties or for legitimate business interests where the law allows. We do not sell personal data or make legally significant automated decisions.</p></Section>
    <Section id="sharing" number="3" title="Who we share it with"><p>We share personal data only when needed with authorised distributors and dealers, logistics partners, banks and payment providers, IT service providers, auditors and advisers, certification bodies, and government authorities where required by law.</p></Section>
    <Section id="transfers" number="4" title="International transfers"><p>OMSONS is based in India, so data may be processed in India and accessed by distributors or service providers in other countries. We apply safeguards required by law, including EU Standard Contractual Clauses where applicable.</p></Section>
    <Section id="retention" number="5" title="How long we keep it"><ul><li>Enquiries that do not become orders: [3] years from last contact.</li><li>Order, invoice and export records: as required by applicable tax, customs and company law, typically [8] years.</li><li>Marketing contacts: until you unsubscribe.</li></ul><p>After that, we delete or anonymise the data.</p></Section>
    <Section id="security" number="6" title="How we protect it"><p>We use reasonable safeguards, including HTTPS, restricted access, secure passwords and confidentiality obligations for staff and service providers. If a data breach occurs, we will notify affected people and authorities where required by law.</p></Section>
    <Section id="cookies" number="7" title="Cookies"><p>This website uses essential cookies and, with your consent, analytics cookies such as [Google Analytics]. You can reject non-essential cookies in the cookie banner or change your choice through Cookie Settings in the footer.</p></Section>
    <Section id="marketing" number="8" title="Marketing"><p>We send product news and exhibition invitations where you have agreed or where the law allows. You can unsubscribe using the link in an email, by replying STOP on WhatsApp, or by writing to us. Order and service messages will continue.</p></Section>
    <Section id="rights" number="9" title="Your rights"><p>You can ask us for a summary of the data we hold, correction or completion, deletion where legally permitted, restriction or objection to processing, withdrawal of consent, and an exportable copy where applicable. Email <a href="mailto:privacy@omsons.com">privacy@omsons.com</a>. We may verify your identity and will respond within the time required by law.</p></Section>
    <Section id="contact" number="10" title="Contact and Grievance Officer"><p>For privacy questions or complaints, contact:</p><address><b>Omsons Glassware Pvt. Ltd.</b><br />Grievance Officer: [Name], [Designation]<br />Email: <a href="mailto:privacy@omsons.com">privacy@omsons.com</a><br />Phone: [+91 XXXXX XXXXX]<br />Address: [Full registered address, India]</address></Section>
    <Section id="other-points" number="11" title="Other points"><ul><li><b>Children:</b> this website is for business users and we do not knowingly collect data from anyone under 18.</li><li><b>Other websites:</b> linked websites have their own privacy policies.</li><li><b>Changes:</b> the latest version of this policy will always appear on this page with its effective date.</li></ul></Section>
    <div className={styles.sourceContact}><strong>Questions about your data?</strong><span>Write to our Grievance Officer at <a href="mailto:privacy@omsons.com">privacy@omsons.com</a>.</span><Link href="/under-development">Contact us</Link></div>
  </article>;
}
