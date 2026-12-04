import Link from "next/link";
import { appRoutes } from "@/lib/routes";
import { getOptimizedImageUrl, getResponsiveImageSources } from "@/lib/image-url";
import styles from "./ProductCard.module.css";

export default function ProductCard({ product, priority = false }) {
  const productName = getProductDisplayName(product);
  const image = getProductCardImage(product);
  const rowCount = product.rowCount ?? product.rows?.length ?? 0;
  const categoryLabel = product.category?.name || "Catalogue product";
  const catNo = product.rows?.[0]?.values?.["Cat. No."] || product.slug;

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
        <div className={styles.badgeRow}>
          <span className={styles.badge}>{categoryLabel}</span>
          {rowCount ? <span className={`${styles.badge} ${styles.status}`}>{rowCount} rows</span> : null}
        </div>
        <h3 className={styles.title}>{productName}</h3>
        <div className={styles.meta}>
          <span>{`Cat. No. ${catNo}`}</span>
          <span>{rowCount} variant{rowCount !== 1 ? "s" : ""}</span>
        </div>
        <Link href={appRoutes.product(product.slug)} className={styles.button}>
          View Details
        </Link>
      </div>
    </article>
  );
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
