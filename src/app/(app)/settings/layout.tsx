import { PageHeader } from "@/components/ui/layout";
import { SettingsNav } from "@/components/settings-nav";

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="max-w-[880px] space-y-6">
      <PageHeader title="Settings" />
      <SettingsNav />
      {children}
    </div>
  );
}
