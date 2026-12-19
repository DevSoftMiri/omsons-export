"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { appRoutes } from "@/lib/routes";
import { getOptimizedImageUrl, getResponsiveImageSources } from "@/lib/image-url";
import styles from "./ProductCard.module.css";

export default function ProductCard({ product, compact = false }) {
  const router = useRouter();
  const productName = getProductDisplayName(product);
  const image = getProductCardImage(product);
  const catNo = product.catalogueNumbers?.find(Boolean) || product.rows?.find((row) => row.values?.["Cat. No."])?.values?.["Cat. No."];
  const variantCount = product.variantCount || product.rowCount || product.rows?.length || product.catalogueNumbers?.length;
  const capacity = product.capacity || getCapacityRange(product.rows);
  const chips = [capacity, product.standards || product.standard, product.material, getVariantValue(product, ["Standard", "Standards", "ASTM", "Material"])].filter((value, index, values) => value && values.indexOf(value) === index).slice(0, 2);

  return (
    <article
      className={`${styles.card} ${styles.liftedCard} ${compact ? styles.compactCard : ""}`}
      role="link"
      tabIndex={0}
      onClick={() => router.push(appRoutes.product(product.slug))}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          router.push(appRoutes.product(product.slug));
        }
      }}
    >
      <div className={styles.imageWrap}>
        <div className={styles.imageGlow} />
        <div className={styles.imageStage}>
          <div className={styles.imageStageBorder} />
          <div className={styles.imagePlatform} />
          <div className={styles.imageReflection} />
          <img
            src={getOptimizedImageUrl(image, 480)}
            srcSet={getResponsiveImageSources(image)}
            sizes="(max-width: 720px) 92vw, (max-width: 1100px) 42vw, 300px"
            alt={productName}
            className={`${styles.image} ${String(image).includes("omsons-germany-logo") ? styles.fallbackImage : ""}`}
            loading="lazy"
            fetchPriority="low"
            decoding="async"
            onError={(event) => {
              event.currentTarget.src = "/omsons-germany-logo.png";
              event.currentTarget.srcSet = "";
              event.currentTarget.classList.add(styles.fallbackImage);
            }}
          />
        </div>
      </div>
      <div className={styles.body}>
        {catNo ? <p className={styles.catalogueNumber}>Cat. no. {catNo}</p> : null}
        <h3 className={styles.title}>{productName}</h3>
        {chips.length ? <div className={styles.chips}>{chips.map((chip) => <span className={styles.chip} key={chip}>{chip}</span>)}</div> : null}
        <div className={styles.footer}>
          {variantCount ? <span className={styles.variantCount}>{variantCount} {variantCount === 1 ? "variant" : "variants"}</span> : <span />}
          <Link href={appRoutes.product(product.slug)} className={styles.button}>
            View Details <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

function getVariantValue(product, keys) {
  const normalizedKeys = keys.map((key) => String(key).toLowerCase().replace(/[^a-z0-9]+/g, ""));
  for (const row of product.rows || []) {
    const values = row?.values || {};
    const entry = Object.entries(values).find(([key, value]) => normalizedKeys.includes(String(key).toLowerCase().replace(/[^a-z0-9]+/g, "")) && String(value || "").trim());
    if (entry) return String(entry[1]).trim();
  }
  return "";
}

function getCapacityRange(rows = []) {
  const entries = rows.map((row) => row.values?.Capacity ?? row.values?.["Capacity mL"] ?? row.values?.["Capacity (mL)"]).filter((value) => value != null && String(value).trim());
  if (!entries.length) return "";
  const parsed = entries.map((value) => String(value).trim().match(/^([\d,.]+)\s*(mL|L)?$/i));
  if (parsed.some((match) => !match)) return entries.length === 1 ? String(entries[0]).trim() : "";
  const units = new Set(parsed.map((match) => (match[2] || "mL").toLowerCase()));
  if (units.size !== 1) return "";
  const numbers = parsed.map((match) => Number(match[1].replace(/,/g, "")));
  const minimum = Math.min(...numbers);
  const maximum = Math.max(...numbers);
  return `${minimum}${minimum === maximum ? "" : `–${maximum}`} ${units.has("l") ? "L" : "mL"}`;
}

function firstUniqueInfo(candidates, excludedValues = []) {
  const excluded = new Set(excludedValues.map((value) => String(value || "").trim().toLowerCase()));
  for (const [value, label] of candidates) {
    const normalized = String(value || "").trim();
    if (normalized && !excluded.has(normalized.toLowerCase())) return { value: normalized, label };
  }
  return null;
}

function getProductCardImage(product) {
  const galleryImages = Array.isArray(product.galleryImages)
    ? product.galleryImages.filter((image) => String(image || "").trim())
    : [];
  const preferredImage = galleryImages[0] || "";

  return product.imageUrl || preferredImage || "/omsons-germany-logo.png";
}

function getProductDisplayName(product) {
  return String(product?.name || "").trim().toLowerCase() === "thimbles" || product?.slug === "thimbles"
    ? "Glass Microfibre Thimbles"
    : product?.name;
}
