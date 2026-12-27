import { en } from "@/messages/en";
import { PublicFooter } from "@/components/public-footer";
import { PublicHeader } from "@/components/public-header";

type LegalPageProps = {
  title: string;
  description: string;
  summary: string[];
  sections: { id: string; heading: string; body: string }[];
};

export function LegalPage({ title, description, summary, sections }: LegalPageProps) {
  const contents = [{ id: "summary", heading: "In plain language" }, ...sections];
  return (
    <div className="min-h-screen bg-background text-ink">
      <PublicHeader />
      <main className="mx-auto grid max-w-[960px] gap-6 px-4 pt-6 pb-12 sm:px-6 sm:pt-10 lg:grid-cols-[224px_640px] lg:gap-x-12 lg:gap-y-8 lg:py-14">
        <header className="mx-auto w-full max-w-[640px] space-y-2 lg:col-start-2">
          <p className="text-sm font-medium text-ink-2">Legal</p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
          <p className="text-base leading-[26px] text-ink-2">{description}</p>
        </header>
        <nav aria-label="On this page" className="sticky top-24 hidden self-start border-l pl-4 lg:col-start-1 lg:row-start-2 lg:block">
          <p className="mb-1 text-sm font-semibold">On this page</p>
          {contents.map(({ id, heading }) => (
            <a key={id} href={`#${id}`} className="flex min-h-11 items-center rounded-md py-2 text-sm text-ink-2 underline-offset-4 hover:text-ink hover:underline focus-visible:underline">
              {heading}
            </a>
          ))}
        </nav>
        <article className="mx-auto w-full max-w-[640px] space-y-7 text-base leading-[26px] text-ink-2 sm:space-y-10 lg:col-start-2 lg:row-start-2">
          <section className="rounded-2xl border bg-surface p-4 sm:p-6">
            <h2 id="summary" tabIndex={-1} className="scroll-mt-28 text-xl font-semibold tracking-tight text-ink">In plain language</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              {summary.map(item => <li key={item}>{item}</li>)}
            </ul>
          </section>
          {sections.map(({ id, heading, body }) => (
            <section key={id} className="space-y-2">
              <h2 id={id} tabIndex={-1} className="scroll-mt-24 text-xl font-semibold tracking-tight text-ink sm:text-2xl">{heading}</h2>
              <p>{body}</p>
            </section>
          ))}
        </article>
      </main>
      <PublicFooter disclaimerInContent={summary.includes(en.brand.collegeBoardDisclaimer)} />
    </div>
  );
}
