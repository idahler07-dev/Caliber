import styles from "./entrance.module.css";

// Cal shares the horizontal axis with the origin of the flight path.
export function RouteArt() {
  return (
    <svg aria-hidden="true" className="absolute inset-0 size-full" viewBox="0 0 500 220">
      <g fill="none" stroke="white" strokeWidth="1.4" opacity=".13">
        <path d="M72 76V220M120 56V220M168 42V220M216 26V220M264 24V220M312 24V220M360 24V220M408 24V220M456 24V220" />
        <path d="M42 182H500M58 134H500M84 86H500M148 38H500" />
      </g>
      <path d="M46 182H500M120 206V42" stroke="#97999e" strokeWidth="2" />
      <ellipse cx="120" cy="182" rx="43" ry="5" fill="#000" opacity=".4" />
      <g className={styles.trail}>
        <path d="M180 168Q288 162 388 71" fill="none" stroke="white" strokeLinecap="round" strokeWidth="5" />
        <g fill="#202124" stroke="#ff792f" strokeWidth="5">
          <circle cx="180" cy="168" r="7" />
          <circle cx="286" cy="141" r="7" />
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
