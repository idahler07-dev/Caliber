"use client";

import * as React from "react";
import { Card, Label, Textarea } from "@/components/ui/controls";
import { TabPanel, Tabs } from "@/components/ui/data";
import { BUILD_NOTICE, BUILD_TRACKS } from "@/lib/essays/prompts";

const KEY = "caliber:build-notes:v1";

export function BuildTracks() {
  const [notes, setNotes] = React.useState<Record<string, string>>({});
  const [track, setTrack] = React.useState<string>(BUILD_TRACKS[0].id);

  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) setNotes(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, []);

  function update(id: string, value: string) {
    const next = { ...notes, [id]: value.slice(0, 3000) };
    setNotes(next);
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* storage full or blocked: notes just will not persist */
    }
  }

  const t = BUILD_TRACKS.find((x) => x.id === track)!;
  const answered = t.questions.filter((_, i) => (notes[`${t.id}:${i}`] ?? "").trim()).length;

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">{BUILD_NOTICE} Notes stay on this device.</p>
      <Tabs label="Tracks" tabs={BUILD_TRACKS.map((x) => ({ value: x.id, label: x.title }))} value={track} onValueChange={setTrack}>
        <TabPanel value={t.id} className="space-y-3 pt-4 outline-none">
          <p className="text-sm text-ink-2">
            {t.blurb} <span className="text-muted-foreground tabular-nums">{answered} of {t.questions.length} answered</span>
          </p>
          <ul className="space-y-3">
            {t.questions.map((q, i) => {
              const id = `${t.id}:${i}`;
              return (
                <li key={id}>
                  <Card className="gap-2">
                    <Label htmlFor={`q-${id}`}>{q}</Label>
                    <Textarea id={`q-${id}`} value={notes[id] ?? ""} onChange={(e) => update(id, e.target.value)} placeholder="A few messy sentences are enough." />
                  </Card>
                </li>
              );
            })}
          </ul>
        </TabPanel>
      </Tabs>
    </div>
  );
}
