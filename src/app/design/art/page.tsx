import type { Metadata } from "next";
import { ART } from "@/components/ui/illustration-art";
import { ArtCard, Illustration, type ArtName } from "@/components/ui/illustration";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Artwork", robots: { index: false, follow: false } };

const names = Object.keys(ART) as ArtName[];

export default function ArtPage() {
  return (
    <main className="mx-auto max-w-[1040px] space-y-10 px-4 py-10">
      <h1 className="text-h1">Artwork</h1>
      <div className="grid gap-4 md:grid-cols-2">
        <ArtCard size="feature" art="layers" title="Reading & Writing" line="38 of 120 solved" action={<Button>Practice</Button>} />
        <ArtCard size="feature" art="graph" tone="graphite" title="Math" line="24 of 100 solved" action={<Button variant="night">Practice</Button>} />
      </div>
      <ArtCard size="feature" tone="amber" art="receipt" title="College costs" line="Tuition and aid" action={<Button>Compare costs</Button>} />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {names.map((name) => (
          <ArtCard key={name} art={name} href="#" as="h3" title={name} line="One short line" />
        ))}
      </div>
      {(["card", "quiet"] as const).map((tone) => (
        <div key={tone} className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {names.map((name) => <Illustration key={name} name={name} tone={tone} />)}
        </div>
      ))}
    </main>
  );
}
