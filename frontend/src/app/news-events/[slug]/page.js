import Link from "next/link";
import StorefrontChrome from "@/components/store/StorefrontChrome";
import styles from "../news-events.module.css";
import ShareLinkButton from "./ShareLinkButton";

const articles = { "digital-certificates": ["Quality news", "Every piece of OMSONS glassware now carries its own digital certificate", "OMSONS now prints a unique QR code on every piece of its laboratory glassware."], "new-filtration-product": ["Product launch", "[New product name] added to the filtration range", "[Product launch details.]"], "arablab-event-report": ["Event report", "OMSONS at ARABLAB [Year]", "[Exhibition summary.]"], "knowledge-hub-launch": ["Company news", "New OMSONS Knowledge Hub", "Practical technical guides for laboratories."], "production-expansion": ["Company news", "[Production expansion headline]", "[Expansion details.]" ] };
export function generateStaticParams() { return Object.keys(articles).map((slug) => ({ slug })); }
export default function NewsArticlePage({ params }) {
  const [category, title, lede] = articles[params.slug] || articles["digital-certificates"];
  return <StorefrontChrome wide><main className={styles.articlePage}><div className={styles.articleBand}><div className={styles.wrap}><Link href="/news-events" className={styles.backLink}>← Back to News &amp; Events</Link><span className={styles.eyebrow}>{category}</span><h1>{title}</h1><p>{lede}</p></div></div><div className={styles.articleLayout}><article className={styles.articleBody}><p>{lede}</p><h2>About OMSONS</h2><p>OMSONS manufactures laboratory products in Ambala, India, and supplies customers worldwide.</p></article><aside className={styles.articleAside}><b>Share this story</b><div className={styles.shareLinks}><a href={`mailto:?subject=${encodeURIComponent(title)}`}>Email</a><ShareLinkButton /></div><Link href="/contact" className={styles.primaryButton}>Contact OMSONS</Link></aside></div></main></StorefrontChrome>;
}
