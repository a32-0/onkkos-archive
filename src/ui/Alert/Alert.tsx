import type { ReactNode } from "react";

import { Icon } from "../Icon/Icon";
import { ICONS } from "../Icon/language";
import styles from "./Alert.module.css";

export type AlertTone = "info" | "success" | "warning" | "error";

const ROLES: Readonly<Record<AlertTone, "alert" | "status" | undefined>> = {
  info: undefined,
  success: "status",
  warning: "status",
  error: "alert",
};

export function Alert({ tone, message }: { tone: AlertTone; message: ReactNode }) {
  return (
    <div className={`${styles.alert} ${styles[tone]}`} role={ROLES[tone]}>
      <Icon name={ICONS.alert[tone]} size={18} />
      <span className={styles.message}>{message}</span>
    </div>
  );
}
