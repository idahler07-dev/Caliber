import { PageSkeleton } from "@/components/ui/states";

// Every page folder in this group re-exports this file. Without its own loading
// file, a page sometimes ignored a click: the data arrived but the page never
// changed. tests/unit/page-loading.test.ts keeps new pages covered.
export default function AppLoading() {
  return <PageSkeleton />;
}
