import { MessagesSquare } from "lucide-react";
import { CaliberLogo } from "@/components/ui/logo";

export default function ParentLinkNotFound() {
  return (
    <main className="mx-auto max-w-md px-4 py-12 text-center text-ink">
      <CaliberLogo animate={false} />
      <div className="mt-10 rounded-lg border border-line bg-surface px-5 py-8">
        <MessagesSquare aria-hidden="true" className="mx-auto mb-5 size-10 text-brand-deep" />
        <p className="text-body-sm text-ink-muted">Page not found</p>
        <h1 className="mt-2 text-h2">This link has ended</h1>
        <p className="mt-3 text-body text-ink-2">Ask the student for a new link.</p>
      </div>
    </main>
  );
}
