"use client";

import React from "react";
import "./bluebook.css";

/* The screen before a module, as in Bluebook: section, directions, what to expect.
   The practice-only toggle lets a student run the module without a countdown. */
const subscribe = () => () => {};

export function BluebookIntro({
  kicker,
  title,
  directions,
  facts,
  untimed,
  onUntimedChange,
  onStart,
  onLeave,
}: {
  kicker: string;
  title: string;
  directions: string;
  facts: [string, string][];
  untimed: boolean;
  onUntimedChange: (v: boolean) => void;
  onStart: () => void;
  onLeave: () => void;
}) {
  const ready = React.useSyncExternalStore(subscribe, () => true, () => false);
  return (
    <div className="bb-root" inert={!ready} data-testid="bb-intro">
      <header className="bb-topbar">
        <div className="bb-topbar-left">
          <div className="bb-section-title">{title}</div>
        </div>
        <div />
        <div className="bb-topbar-right">
          <button type="button" className="bb-tool-btn" onClick={onLeave}>
            <span>Leave</span>
          </button>
        </div>
      </header>
      <div className="bb-dashed-strip" aria-hidden="true" />
      <main className="bb-intro">
        <section className="bb-intro-card" aria-labelledby="bb-intro-title">
          <p className="bb-intro-kicker">{kicker}</p>
          <h2 id="bb-intro-title" className="bb-intro-title">
            {title}
          </h2>
          <p className="bb-intro-text">{directions}</p>
          <dl className="bb-intro-facts">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <label className="bb-intro-check">
            <input type="checkbox" checked={untimed} onChange={(e) => onUntimedChange(e.target.checked)} />
            <span>Practice without a timer</span>
          </label>
          <div className="bb-intro-actions">
            <button type="button" className="bb-btn-ghost" onClick={onLeave}>
              Not now
            </button>
            <button type="button" className="bb-btn-primary" onClick={onStart}>
              Start module
            </button>
          </div>
        </section>
      </main>
      <div className="bb-dashed-strip" aria-hidden="true" />
    </div>
  );
}
