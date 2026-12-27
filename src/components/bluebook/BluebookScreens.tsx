"use client";

/* Bluebook's break screen and finished screen, matched to the captures in
   caliber-design/references/bluebook/break-and-finished-screens.png. */
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import "./bluebook.css";
import { bbFonts } from "./fonts";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function BluebookBreakScreen({
  seconds = 600,
  studentName = "Practice Candidate",
  onResume,
}: {
  seconds?: number;
  studentName?: string;
  onResume: () => void;
}) {
  const safeSeconds = Math.max(0, Math.floor(seconds));
  const [endsAt] = useState(() => Date.now() + safeSeconds * 1000);
  const [left, setLeft] = useState(safeSeconds);
  const resumedRef = useRef(false);
  useEffect(() => {
    const id = window.setInterval(() => setLeft(Math.max(0, Math.ceil((endsAt - Date.now()) / 1000))), 250);
    return () => window.clearInterval(id);
  }, [endsAt]);
  // Practice: the break ends by itself when the clock runs out, as on test day
  useEffect(() => {
    if (left <= 0 && !resumedRef.current) {
      resumedRef.current = true;
      onResume();
    }
  }, [left, onResume]);

  return (
    <div className={`bb-root bb-break-root ${bbFonts}`}>
      <main className="bb-break-layout">
        <section className="bb-break-left">
          <div className="bb-break-box" role="timer" aria-label="Remaining break time">
            <div className="bb-break-box-label">Remaining Break Time</div>
            <div className="bb-break-box-clock">
              {pad(Math.floor(left / 60))} : {pad(left % 60)}
            </div>
          </div>
          <button type="button" className="bb-yellow-btn" onClick={onResume}>
            Resume Testing
          </button>
        </section>
        <section className="bb-break-right">
          <h1>Practice Test Break</h1>
          <p>
            You can resume this practice test as soon as you&apos;re ready to move on. On test day, you&apos;ll wait
            until the clock counts down. Read below to see how breaks work on test day.
          </p>
          <hr />
          <h2>Take a Break: Do Not Close Your Device</h2>
          <p>You may leave the room, but do not disturb students who are still testing.</p>
          <p>Do not exit the page or close your laptop. Testing won&apos;t resume until you return.</p>
          <p className="bb-break-strong">Follow these rules during the break:</p>
          <ol>
            <li>Do not access your phone, textbooks, notes, or the internet.</li>
            <li>Do not eat or drink in the test room.</li>
            <li>Do not speak in the test room; outside the test room, do not discuss the exam with anyone.</li>
          </ol>
        </section>
      </main>
      <footer className="bb-break-name">{studentName}</footer>
    </div>
  );
}

export function BluebookFinishedScreen({
  message,
  actionLabel = "Return to Home",
  href = "/sat",
}: {
  message: string;
  actionLabel?: string;
  href?: string;
}) {
  return (
    <div className={`bb-root bb-finished-root ${bbFonts}`}>
      <main className="bb-finished">
        <h1>You&apos;re All Finished!</h1>
        <div className="bb-finished-card">
          <svg className="bb-finished-art" width="200" height="150" viewBox="0 0 200 150" fill="none" aria-hidden="true">
            <g stroke="#1e1e1e" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <rect x="52" y="34" width="96" height="66" rx="6" fill="#ffffff" />
              <path d="M36 112h128l-10-12H46z" fill="#ffffff" />
              <circle cx="100" cy="67" r="20" fill="#e9edf9" />
              <path d="M92 64v1M108 64v1" />
              <path d="M91 72c4 5 14 5 18 0" />
            </g>
            <g strokeWidth="3" strokeLinecap="round">
              <path d="M40 30l-6-8" stroke="#324dc7" />
              <path d="M28 52h-9" stroke="#fedb00" />
              <path d="M160 30l6-8" stroke="#2a9d8f" />
              <path d="M172 52h9" stroke="#324dc7" />
              <path d="M100 18v-10" stroke="#fedb00" />
              <path d="M66 16l-4-8" stroke="#2a9d8f" />
              <path d="M134 16l4-8" stroke="#e76f51" />
              <path d="M24 82l-8 3" stroke="#e76f51" />
              <path d="M176 82l8 3" stroke="#fedb00" />
            </g>
          </svg>
          <p>{message}</p>
          <Link href={href} className="bb-yellow-btn">
            {actionLabel}
          </Link>
        </div>
      </main>
    </div>
  );
}
