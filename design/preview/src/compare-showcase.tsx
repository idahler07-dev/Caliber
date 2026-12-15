/*
 * Before and after (Dec 15, colour, Cal and numbers plan): Cal's finish live
 * side by side, then screenshots of this morning's screens next to the new
 * ones at real size (laptop 1280 wide, phone 390 wide). "After" pages are live
 * in this preview too.
 */
import { Cal } from "../../components/cal";

const CHANGES = [
  "One accent colour, iris, for buttons, links, progress and Cal; no cyan, amber or orange",
  "A neutral near-black for text and the one dark card, instead of navy",
  "Cal drawn as a flat character with one shade and a light stroke: no glassy shine",
  "Each number shows once, in one style: big numbers with a bar, a countdown only within 14 days",
  "Red only for what's due in 3 days or less; grey college tiles; no shadows on plain cards",
  "Onboarding: grade tiles, real flags, an SAT score picker, and your road to applying",
];

const SCREENS = [
  { key: "home", name: "Home", href: "#home" },
  { key: "onboarding-grade", name: "Onboarding: grade", href: "#onboarding" },
  { key: "onboarding-sat", name: "Onboarding: SAT", href: "#onboarding" },
  { key: "onboarding-recap", name: "Onboarding: summary", href: "#onboarding" },
  { key: "sign-in", name: "Sign-in", href: "#sign-in" },
];

function Shot({ src, label, phone }: { src: string; label: string; phone?: boolean }) {
  return (
    <figure className="flex min-w-0 flex-col gap-2">
      <figcaption className="text-caption font-semibold text-muted-foreground">{label}</figcaption>
      <a href={src} target="_blank" rel="noreferrer" title="Open at full size" className="block overflow-hidden rounded-xl shadow-[0_0_0_1px_var(--border)]">
        <img src={src} alt={label} loading="lazy" width={phone ? 390 : 1280} height={phone ? 844 : 860} className={phone ? "block w-[390px] max-w-full" : "block w-full"} />
      </a>
    </figure>
  );
}

export function CompareShowcase() {
  return (
    <div className="flex flex-col gap-8">
      <ul className="grid gap-x-8 gap-y-1.5 text-sm text-ink-2 md:grid-cols-2">
        {CHANGES.map((c) => (
          <li key={c} className="flex gap-2">
            <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-brand" />
            {c}
          </li>
        ))}
      </ul>

      <section aria-label="Cal, before and after" className="grid grid-cols-2 gap-4 max-md:grid-cols-1">
        {([
          ["Before: glass", "glass"],
          ["After: drawn, flat", "cel"],
        ] as const).map(([label, finish]) => (
          <div key={finish} className="flex flex-col gap-4 rounded-[20px] bg-white p-5 shadow-[0_0_0_1px_var(--border)]">
            <div className="text-sm font-semibold">{label}</div>
            <div className="flex items-end gap-6">
              <Cal finish={finish} size={112} alive />
              <Cal finish={finish} size={64} />
              <Cal finish={finish} size={40} />
              <Cal finish={finish} size={28} />
            </div>
          </div>
        ))}
      </section>

      {SCREENS.map((s) => (
        <section key={s.key} aria-label={`${s.name}, before and after`} className="flex flex-col gap-4 rounded-[20px] bg-white p-4 shadow-[0_0_0_1px_var(--border)]">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="text-body font-semibold">{s.name}</h3>
            <a href={s.href} className="text-label font-medium text-brand-text underline decoration-brand/30 underline-offset-4 hover:decoration-current">Open the live page</a>
          </div>
          <div className="grid grid-cols-2 gap-4 max-md:grid-cols-1">
            <Shot src={`./compare/${s.key}-desk-before.jpg`} label="Laptop, this morning" />
            <Shot src={`./compare/${s.key}-desk-after.jpg`} label="Laptop, now" />
          </div>
          <div className="flex flex-wrap gap-4">
            <Shot phone src={`./compare/${s.key}-phone-before.jpg`} label="Phone, this morning (real size)" />
            <Shot phone src={`./compare/${s.key}-phone-after.jpg`} label="Phone, now (real size)" />
          </div>
        </section>
      ))}
    </div>
  );
}
