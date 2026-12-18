"use client";
export default function ShareLinkButton() {
  const copyLink = async () => {
    try { await navigator.clipboard?.writeText(window.location.href); } catch {}
  };
  return <button type="button" onClick={copyLink}>Copy link</button>;
}
