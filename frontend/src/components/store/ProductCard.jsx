import Link from "next/link";
import { appRoutes } from "@/lib/routes";
import { getOptimizedImageUrl, getResponsiveImageSources } from "@/lib/image-url";
import styles from "./ProductCard.module.css";

export default function ProductCard({ product, priority = false }) {
  const productName = getProductDisplayName(product);
  const image = getProductCardImage(product);
  const rowCount = product.rowCount ?? product.rows?.length ?? 0;
  const catNo = product.rows?.[0]?.values?.["Cat. No."] || product.catalogueNumbers?.[0] || product.slug;
  const capacity = product.capacity || getVariantValue(product, ["Capacity", "Capacity mL", "Capacity (mL)"]);
  const variantCount = product.variantCount || product.catalogueNumbers?.length || rowCount || 1;
  const secondary = firstUniqueInfo([
    [capacity, "Capacity"],
    [product.catalogueSeries, "Series"],
    [product.subcategory, "Type"],
    [product.category?.name, "Category"],
  ]);
  const detail = firstUniqueInfo([
    [product.standards, "Standard"],
    [product.material, "Material"],
    [getVariantValue(product, ["Standard", "Standards", "Material"]), "Specification"],
    [product.technicalTags?.[0], "Product group"],
    [product.catalogueNumbers?.[0], "Catalogue No."],
    [product.category?.name, "Category"],
  ], [secondary?.value]);
  const hasLongInfo = [secondary?.value, detail?.value].some((value) => String(value || "").length > 18);
  const infoCards = [
    { value: variantCount, label: "Variants" },
    secondary ? { value: secondary.value, label: secondary.label } : detail ? { value: detail.value, label: detail.label } : null,
    !hasLongInfo && detail ? { value: detail.value, label: detail.label } : null,
  ].filter(Boolean);

  return (
    <article className={styles.card}>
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
            className={styles.image}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            decoding="async"
            onError={(event) => {
              event.currentTarget.src = "/omsons-germany-logo.png";
              event.currentTarget.srcSet = "";
            }}
          />
        </div>
      </div>
      <div className={styles.body}>
        <h3 className={styles.title}>{productName}</h3>
        <div className={styles.mobileMeta}>
          <span>{`Cat. No. ${catNo}`}</span>
          {capacity ? <span>{capacity}</span> : null}
        </div>
        <div className={styles.infoStrip} style={{ "--info-count": infoCards.length }}>
          {infoCards.map((item, index) => (
            <span key={`${item.label}-${index}`}><strong>{item.value}</strong><small>{item.label}</small></span>
          ))}
        </div>
        <Link href={appRoutes.product(product.slug)} className={styles.button}>
          View Details
        </Link>
      </div>
    </article>
  );
}

function getVariantValue(product, keys) {
  const row = product.rows?.find((item) => item?.values);
  if (!row) return "";
  const key = keys.find((candidate) => row.values[candidate] != null && String(row.values[candidate]).trim());
  return key ? String(row.values[key]).trim() : "";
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
