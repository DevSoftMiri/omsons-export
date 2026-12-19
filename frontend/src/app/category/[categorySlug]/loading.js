import styles from "./loading.module.css";

const PLACEHOLDER_CARDS = Array.from({ length: 12 }, (_, index) => index);

export default function CategoryLoading() {
  return (
    <div className={styles.wrap} role="status" aria-live="polite" aria-label="Loading category">
      <div className={styles.heading}>
        <span className={`${styles.block} ${styles.lineLg}`} />
        <span className={`${styles.block} ${styles.lineMd}`} />
      </div>
      <div className={styles.grid}>
        {PLACEHOLDER_CARDS.map((index) => (
          <div className={styles.card} key={index}>
            <span className={`${styles.block} ${styles.thumb}`} />
            <span className={`${styles.block} ${styles.lineSm}`} />
            <span className={`${styles.block} ${styles.lineMd}`} />
          </div>
        ))}
      </div>
    </div>
  );
}
