/** @type {import('next').NextConfig} */

// Shared caches (Cloudways Varnish, Apache mod_cache, CDNs) key on URL alone.
// An App Router page answers the same URL with either an HTML document or an
// RSC flight payload depending on request headers, so a cache that ignores
// those headers can hand the browser the wrong one - which React reports as a
// hard navigation error. Declaring the RSC headers in Vary and keeping these
// dynamic routes out of shared caches makes that impossible.
const RSC_VARY = "RSC, Next-Router-State-Tree, Next-Router-Prefetch, Next-Url";

const dynamicRouteHeaders = [
  { key: "Vary", value: RSC_VARY },
  { key: "Cache-Control", value: "private, no-store, must-revalidate" },
];

const nextConfig = {
  /* config options here */
  reactCompiler: true,
  async headers() {
    return [
      { source: "/category/:slug*", headers: dynamicRouteHeaders },
      { source: "/product/:slug*", headers: dynamicRouteHeaders },
      { source: "/products", headers: dynamicRouteHeaders },
      { source: "/", headers: [{ key: "Vary", value: RSC_VARY }] },
    ];
  },
};

export default nextConfig;
