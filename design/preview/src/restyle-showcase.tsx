/*
 * Calm restyle (Dec 15): before and after, as screenshots at real size
 * (laptop 1280 wide, phone 390 wide). The "after" pages are also live in this
 * preview: the links open them.
 */
const SCREENS = [
  { key: "home", name: "Home" },
  { key: "onboarding", name: "Onboarding" },
  { key: "sign-in", name: "Sign-in" },
] as const;

const CHANGES = [
  "Inter instead of Plus Jakarta Sans; nothing heavier than 600, headings at 500",
  "Headings one step smaller (page title 28 px, was 32)",
  "8 px corners on buttons and inputs, 12 px on cards (were 10 to 28)",
  "Hairline borders, no card shadows; white cards on a light grey page",
  "Flat buttons 36 px tall (were 40 with a glossy drop shadow)",
  "Next step is a light card with one dark button, not a big dark box",
  "Quiet status tags and college tiles: a small dot, a light tint",
  "Sentence-case labels instead of SPACED CAPITALS",
];

function Shot({ src, label, phone }: { src: string; label: string; phone?: boolean }) {
  return (
    <figure className="flex min-w-0 flex-col gap-2">
      <figcaption className="text-caption font-medium text-muted-foreground">{label}</figcaption>
      <a href={src} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-lg shadow-[0_0_0_1px_var(--border)]" title="Open at full size">
        <img src={src} alt={label} loading="lazy" width={phone ? 390 : 1280} height={phone ? 844 : 860} className={phone ? "block w-[390px] max-w-full" : "block w-full"} />
      </a>
    </figure>
  );
}

export function RestyleShowcase() {
  return (
    <div className="flex flex-col gap-8">
      <ul className="grid gap-x-8 gap-y-1.5 text-sm text-ink-2 md:grid-cols-2">
        {CHANGES.map((c) => (
          <li key={c} className="flex gap-2">
            <span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-dis" />
            {c}
          </li>
        ))}
      </ul>
      {SCREENS.map((s) => (
        <section key={s.key} aria-label={`${s.name}, before and after`} className="flex flex-col gap-4 rounded-xl bg-white p-4 shadow-[0_0_0_1px_var(--border)]">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="text-body font-medium">{s.name}</h3>
            <a href={`#${s.key}`} className="text-label text-ink underline decoration-ink/25 underline-offset-4 hover:decoration-current">Open the live page</a>
          </div>
          <div className="grid grid-cols-2 gap-4 max-md:grid-cols-1">
            <Shot src={`./restyle/${s.key}-desk-before.jpg`} label="Laptop, before" />
            <Shot src={`./restyle/${s.key}-desk-after.jpg`} label="Laptop, after" />
          </div>
          <p className="text-caption text-muted-foreground">Laptop shots are scaled to fit; tap one to see it at real size.</p>
          <div className="flex flex-wrap gap-4">
            <Shot phone src={`./restyle/${s.key}-phone-before.jpg`} label="Phone, before (real size)" />
            <Shot phone src={`./restyle/${s.key}-phone-after.jpg`} label="Phone, after (real size)" />
          </div>
        </section>
      ))}
    </div>
  );
}
