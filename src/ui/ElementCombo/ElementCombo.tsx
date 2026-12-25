import styles from "./ElementCombo.module.css";

export function ElementCombo({
  meets,
  makes,
  arrow,
}: {
  meets: string;
  makes: string;
  arrow: string;
}) {
  return (
    <span className={styles.combo}>
      <span className={styles.meets}>{meets}</span>
      <span className={styles.arrow} aria-label={arrow}>
        →
      </span>
      <span className={styles.makes}>{makes}</span>
    </span>
  );
}
