import styles from "./CategoryIntro.module.css";

export default function CategoryIntro({ label, title, heading, description, facts = [] }) {
  const visibleFacts = facts.filter((fact) => fact?.value && fact?.label);
  return (
    <section className={styles.intro} aria-labelledby="category-intro-title">
      <div className={styles.headingBlock}>
        {label ? <p className={styles.label}>{label}</p> : null}
        <h1 id="category-intro-title" className={styles.title}>{title}</h1>
      </div>
      <div className={styles.copy}>
        {heading ? <h2>{heading}</h2> : null}
        {description ? <p>{description}</p> : null}
      </div>
      {visibleFacts.length ? <div className={styles.facts}>
        {visibleFacts.map((fact) => <div className={styles.fact} key={`${fact.label}-${fact.value}`}><strong>{fact.value}</strong><span>{fact.label}</span></div>)}
      </div> : null}
    </section>
  );
}
