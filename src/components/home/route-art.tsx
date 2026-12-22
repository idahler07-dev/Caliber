import styles from "./entrance.module.css";
import { apricot, ice, ink, orange, SpeedLines } from "./art";

// The sheet crosses the mascot's baseline at (200, 182).
export function RouteArt() {
  return (
    <svg aria-hidden="true" className="absolute inset-0 size-full" viewBox="0 0 500 220">
      <path d="M0 220Q150 157 255 181T500 140V220Z" fill="var(--color-brand-tint)" />
      <path d="M80 220Q209 169 308 187T500 163V220Z" fill={ice} />
      <path d="M94 186Q178 162 302 181L250 198Q164 190 94 186Z" fill="white" />
      <ellipse cx="200" cy="182" rx="41" ry="5" fill={ink} opacity=".09" />
      <SpeedLines transform="translate(65 90) scale(1.14)" />
      <path className={styles.trail} d="M247 153C287 164 326 121 305 109S269 149 326 142Q357 139 377 103"
        stroke={ink} strokeWidth="3" strokeDasharray="8 8" strokeLinecap="round" fill="none" />
      <g className={styles.plane} strokeLinejoin="round">
        <path d="M312 63 459 21 408 116 371 85 352 77Z" fill={apricot} />
        <path d="M352 77 459 21 371 85 363 110Z" fill={ink} />
        <path d="M363 110 371 85 387 98Z" fill={ice} />
        <path d="M371 85 459 21 408 116Z" fill={orange} />
      </g>
    </svg>
  );
}
