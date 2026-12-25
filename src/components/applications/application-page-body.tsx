"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ApplicationChecklist } from "./application-checklist";
import type { ApplicationProp } from "@/server/application-view";

export function ApplicationPageBody({ app }: { app: ApplicationProp }) {
  const router = useRouter();
  const [focusId, setFocusId] = React.useState<string | null>(null);
  React.useEffect(() => setFocusId(window.location.hash.slice(1) || null), []);
  return (
    <ApplicationChecklist
      app={app}
      focusId={focusId}
      onDeleted={() => {
        router.push("/applications");
        router.refresh();
      }}
    />
  );
}
