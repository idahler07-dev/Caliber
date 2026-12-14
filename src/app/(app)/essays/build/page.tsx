import { PageHeader } from "@/components/ui/layout";
import { BuildTracks } from "@/components/essays/build-tracks";

export const metadata = { title: "Build my essay" };

export default function BuildPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Essays"
        title="Build my essay"
        lede="Answer in your own words to find the story only you can tell."
      />
      <BuildTracks />
    </div>
  );
}
