import type { ReactNode } from "react";
import styles from "./tool-panel.module.css";

/** Input and live output stay paired even inside the narrower signed-in shell. */
export function ToolPanel({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return (
    <div className="@container">
      <div className={styles.panel} data-wide={wide}>
        {children}
      </div>
    </div>
  );
}
