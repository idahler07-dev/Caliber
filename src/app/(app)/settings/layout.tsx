import { PageHeader } from "@/components/ui/layout";
import { SettingsNav } from "@/components/settings-nav";

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="max-w-[908px] space-y-3 md:space-y-6">
      <PageHeader title="Settings" />
      <div className="grid min-w-0 items-start gap-5 md:grid-cols-[220px_minmax(0,640px)] md:gap-8 lg:gap-12">
        <SettingsNav />
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
