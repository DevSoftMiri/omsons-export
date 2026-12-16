import Link from "next/link";

export default function CategoryNavigationLink({ href, prefetch, ...props }) {
  if (typeof href === "string" && href.startsWith("/category/")) {
    return <a href={href} {...props} />;
  }
  return <Link href={href} prefetch={prefetch} {...props} />;
}
