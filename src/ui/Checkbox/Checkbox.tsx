import { useId, type InputHTMLAttributes } from "react";

import { Icon } from "../Icon/Icon";
import styles from "./Checkbox.module.css";
import { ICONS } from "../Icon/language";

const TICK = "M7.05 11.25L10.6 14.8L16.95 8.45";

export function Checkbox({
  label,
  checked,
  ...rest
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "className" | "style" | "aria-label"> & {
  label: string;
  checked: boolean;
}) {
  const mask = useId();
  return (
    <span className={checked ? styles.on : styles.off}>
      <input
        {...rest}
        type="checkbox"
        className={styles.input}
        checked={checked}
        aria-label={label}
      />
      {checked ? (
        <svg className={styles.mark} viewBox="0 0 24 24" aria-hidden focusable="false">
          <mask id={mask} maskUnits="userSpaceOnUse" x={0} y={0} width={24} height={24}>
            <rect width={24} height={24} fill="white" />
            <path className={styles.tick} d={TICK} pathLength={1} />
          </mask>
          <rect x={3} y={3} width={18} height={18} rx={2} mask={`url(#${mask})`} />
        </svg>
      ) : (
        <Icon name={ICONS.control.unchecked} />
      )}
    </span>
  );
}
