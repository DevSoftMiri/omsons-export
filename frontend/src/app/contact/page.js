import Link from "next/link";
import StorefrontHeader from "@/components/store/StorefrontHeader";
import Footer from "@/components/landing/Footer";

export default function ContactPage() {
  return <main style={{ minHeight: "100vh", background: "#f4f8fc", color: "#0b3159" }}><StorefrontHeader /><section style={{ maxWidth: 1100, margin: "0 auto", padding: "180px 24px 90px" }}><p style={{ color: "#0872ba", fontWeight: 800, letterSpacing: ".14em" }}>CONTACT OMSONS</p><h1 style={{ color: "#086bb0", fontSize: "clamp(42px, 6vw, 72px)", margin: "14px 0 20px" }}>Let’s discuss your study</h1><p style={{ maxWidth: 700, fontSize: 20, lineHeight: 1.6 }}>Tell us about your validation requirements and our team will help you plan the right support for your pharmaceutical or biopharma application.</p><a href="mailto:info@omsonslabs.com" style={{ display: "inline-block", marginTop: 28, padding: "15px 26px", borderRadius: 999, background: "#0872ba", color: "#fff", fontWeight: 750, textDecoration: "none" }}>Email us →</a><br /><Link href="/validation-services" style={{ display: "inline-block", marginTop: 24, color: "#0872ba", fontWeight: 700 }}>← Back to validation services</Link></section><Footer /></main>;
}
