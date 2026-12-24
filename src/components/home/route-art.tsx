import styles from "./entrance.module.css";

// The arc starts just beyond Cal’s shadow.
export function RouteArt() {
  return (
    <svg aria-hidden="true" className="absolute inset-0 size-full" viewBox="0 0 500 220">
      <ellipse cx="120" cy="182" rx="43" ry="5" fill="#000" opacity=".4" />
      <g className={styles.trail}>
        <path d="M181 165C262 192 343 115 302 100C265 86 262 164 385 73" fill="none" stroke="white" strokeLinecap="round" strokeWidth="4" />
        <g fill="#202124" stroke="#ff792f" strokeWidth="5">
          <circle cx="180" cy="165" r="7" />
        </g>
      </g>
      <g className={styles.plane} strokeLinejoin="round" strokeWidth="3">
        <path d="M349 53 455 19 418 105 389 76 373 95 373 67Z" fill="#fff" stroke="#fff" />
        <path d="M373 67 455 19 389 76 373 95Z" fill="#ff6819" stroke="#ff6819" />
        <path d="M389 76 455 19 418 105Z" fill="#ffac75" stroke="#ffac75" />
      </g>
    </svg>
  );
}
