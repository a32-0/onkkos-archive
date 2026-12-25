import styles from "./Switch.module.css";

export function Switch({
  label,
  on,
  onChange,
}: {
  label: string;
  on: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      className={styles.switch}
      aria-label={label}
      aria-checked={on}
      onClick={() => onChange(!on)}
    >
      <span className={on ? styles.on : styles.off}>
        <span className={styles.knob} />
      </span>
    </button>
  );
}
