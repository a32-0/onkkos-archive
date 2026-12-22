import { Icon } from "../Icon/Icon";
import { ICONS } from "../Icon/language";
import styles from "./Alert.module.css";

export type AlertTone = "info" | "success" | "warning" | "error";

export function Alert({ tone, message }: { tone: AlertTone; message: string }) {
  return (
    <div className={`${styles.alert} ${styles[tone]}`} role={tone === "error" ? "alert" : "status"}>
      <Icon name={ICONS.alert[tone]} size={18} />
      <span className={styles.message}>{message}</span>
    </div>
  );
}
