"use client";

import { useState } from "react";

type Point = { date: string; score: number };
const y = (score: number) => (100 * (1600 - score)) / 1200;

export function ScoreTrend({ points, target }: { points: Point[]; target?: number | null }) {
  const [active, setActive] = useState<number | null>(null);
  if (!points.length) return null;
  const current = points[active ?? -1] ?? points[points.length - 1];
  const x = (i: number) => (100 * i) / (points.length - 1);
  return (
    <section aria-labelledby="trend" className="rounded-[20px] border border-line p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="trend" className="text-xl font-semibold tracking-tight">
          Official score history
        </h2>
        <p aria-live="polite" className="text-sm text-ink-2 tabular-nums">
          {current.date} · <strong className="text-lg text-ink">{current.score}</strong>
        </p>
      </div>
      {points.length === 1 ? (
        <p className="mt-2 text-sm text-ink-2">One more test draws your line.</p>
      ) : (
        <>
          <div className="relative mt-7 mr-4 mb-5 ml-12 h-40 sm:h-56" onMouseLeave={() => setActive(null)}>
            {[400, 800, 1200, 1600].map((n) => (
              <div
                key={n}
                aria-hidden="true"
                className="absolute w-full border-t border-line"
                style={{ top: y(n) + "%" }}
              >
                <span className="absolute -left-12 w-9 -translate-y-1/2 text-right text-xs text-ink-2">
                  {n}
                </span>
              </div>
            ))}
            {target && target >= 400 && target <= 1600 && (
              <div
                className="absolute w-full border-t-2 border-dashed border-brand"
                style={{ top: y(target) + "%" }}
              >
                <span
                  className={`absolute left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-surface px-1 text-xs font-medium text-brand-text ${target > 1450 ? "top-1" : "bottom-1"}`}
                >
                  Goal {target}
                </span>
              </div>
            )}
            <svg
              aria-hidden="true"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute size-full overflow-visible"
            >
              <polyline
                points={points.map((p, i) => x(i) + "," + y(p.score)).join(" ")}
                vectorEffect="non-scaling-stroke"
                stroke="currentColor"
                strokeWidth="2.5"
                fill="none"
                strokeLinejoin="round"
              />
            </svg>
            {points.map(({ date, score }, i) => (
              <button
                key={i}
                aria-label={date + ", " + score}
                aria-pressed={active === i}
                onFocus={() => setActive(i)}
                onMouseEnter={() => setActive(i)}
                onClick={() => setActive(i)}
                className="absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full"
                style={{ left: x(i) + "%", top: y(score) + "%" }}
              >
                <span
                  className={`rounded-full ring-2 ring-surface ${active === i ? "size-3 bg-brand-deep" : "size-2.5 bg-ink"}`}
                />
              </button>
            ))}
          </div>
          <div className="ml-8 flex justify-between text-xs text-ink-2">
            {points.map(({ date }, i) =>
              i === 0 || i === points.length - 1 ? <span key={i}>{date}</span> : null,
            )}
          </div>
          <details>
            <summary className="cursor-pointer py-3 text-sm font-medium text-ink-2">Show as table</summary>
            <table aria-label="Official score history" className="w-full text-left text-sm tabular-nums">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Score</th>
                </tr>
              </thead>
              <tbody>
                {points.map(({ date, score }, i) => (
                  <tr key={i}>
                    <td>{date}</td>
                    <td>{score}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </>
      )}
    </section>
  );
}
