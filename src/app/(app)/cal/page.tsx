import { CalHero } from "@/components/ui/cal";
import { PageHeader } from "@/components/ui/layout";
import { CalChat } from "@/components/cal-chat";

export const metadata = { title: "Cal" };

export default function CalPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Assistant"
        title="Cal"
        lede="Your admissions counselor and SAT tutor. Cal never writes your essays."
        aside={<CalHero className="size-24" title="Cal" />}
      />
      <CalChat />
    </div>
  );
}
