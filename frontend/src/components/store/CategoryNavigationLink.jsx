import Link from "next/link";

/**
 * Category links used to be downgraded to plain <a> tags to work around the
 * black "This page couldn't load" screen. The cause is handled at the cache /
 * error-boundary level now, so these are real client-side transitions again.
 */
export default function CategoryNavigationLink({ href, prefetch, ...props }) {
  return <Link href={href} prefetch={prefetch} {...props} />;
}
