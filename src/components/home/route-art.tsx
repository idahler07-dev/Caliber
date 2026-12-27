import styles from "./entrance.module.css";
import { ink, orange } from "./art";

// The sheet crosses the mascot's baseline at (200, 182).
export function RouteArt() {
  return (
    <svg aria-hidden="true" className="absolute inset-0 size-full" viewBox="0 0 500 220">
      <path d="M0 220Q110 160 283 181T500 116V220Z" fill="#ffe0bd" />
      <path d="M70 220Q170 192 304 196T500 161V220Z" fill="#ffc284" />
      <ellipse cx="200" cy="182" rx="42" ry="5" fill={ink} opacity=".09" />
      <path className={styles.trail} d="M327 110C234 137 238 177 305 174Q364 170 425 164Q377 164 305 170C248 172 255 140 327 110Z" fill={ink} />
      <g className={styles.plane}>
        <path d="M289 75 458 16 330 138 322 84Z" fill={ink} />
        <path d="M289 75 458 16 397 115 354 97 330 88Z" fill={orange} />
        <path d="M330 88 458 16 352 96 330 138Z" fill="#ffd5a4" />
        <path d="M352 96 458 16 397 115Z" fill="#ff5800" />
      </g>
    </svg>
  );
}
