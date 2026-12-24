"use client";

import Image from "next/image";
import { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useReducedMotion } from "./motion";

const tasks = [
  {
    art: "campus",
    note: "Which schools did I save?",
    title: "College list",
    result: "3 schools saved",
    angle: -4,
  },
  {
    art: "essay",
    note: "Where’s my latest draft?",
    title: "Personal essay",
    result: "Draft in progress",
    angle: 3,
  },
  {
    art: "dates",
    note: "When is Yale due?",
    title: "Yale deadline",
    result: "January 3",
    angle: -3,
  },
  {
    art: "aid",
    note: "Can I afford my list?",
    title: "College costs",
    result: "Compare after aid",
    angle: 4,
  },
] as const;

function PlanItem({
  task,
  progress,
  index,
}: {
  task: (typeof tasks)[number];
  progress: MotionValue<number>;
  index: number;
}) {
  const reduced = useReducedMotion();
  const start = 0.035 * index;
  const rotate = useTransform(progress, [start, 0.9 + start], [task.angle, 0]);
  const y = useTransform(
    progress,
    [start, 0.9 + start],
    [index % 2 ? 5 : -5, 0],
  );
  const note = useTransform(progress, [start + 0.12, start + 0.39], [1, 0]);
  const answer = useTransform(progress, [start + 0.29, start + 0.72], [0, 1]);
  const scale = useTransform(progress, [start, start + 0.82], [0.85, 1]);

  return (
    <motion.li
      key={reduced ? "static" : "animated"}
      className="relative isolate flex min-h-44 flex-col overflow-hidden rounded-[18px] border border-line-subtle bg-surface p-4 sm:min-h-[220px] sm:p-6"
      style={reduced ? undefined : { rotate, y }}
    >
      <motion.div style={reduced ? undefined : { opacity: answer }}>
        <p className="text-sm text-ink-muted">{task.title}</p>
        <p className="mt-1 text-base font-semibold leading-tight tracking-tight sm:text-xl">
          {task.result}
        </p>
      </motion.div>
      {!reduced && (
        <motion.p
          aria-hidden="true"
          className="absolute inset-x-4 top-4 text-base font-medium leading-tight text-ink-2 sm:inset-x-6 sm:top-6 sm:text-xl"
          style={{ opacity: note }}
        >
          {task.note}
        </motion.p>
      )}
      <motion.div
        aria-hidden="true"
        className="absolute right-0 bottom-0 w-full max-w-[56%] min-[1024px]:max-w-[90%] max-sm:max-w-[160px] max-sm:w-[94%] origin-bottom-right [mask-image:linear-gradient(90deg,transparent,#000_10%)]"
        style={reduced ? undefined : { scale }}
      >
        <Image
          className="block h-auto w-full"
          src={`/home-tools/${task.art}.svg`}
          width={420}
          height={210}
          alt=""
        />
      </motion.div>
    </motion.li>
  );
}

/** The cards settle into one tidy row as they enter. No sticky track or spacer. */
export function ChaosToOrder() {
  const story = useRef<HTMLUListElement>(null);
  const { scrollYProgress } = useScroll({
    target: story,
    offset: ["start end", "center 58%"],
  });
  return (
    <section
      aria-labelledby="chaos-title"
      className="mx-auto max-w-[1240px] px-5 pt-16 pb-8 md:px-10 md:pt-24 md:pb-12"
    >
      <h2
        id="chaos-title"
        className="mx-auto text-center text-l-h2-sm text-balance md:text-l-h2"
      >
        One plan for every application.
      </h2>
      <ul
        ref={story}
        className="mt-9 grid grid-cols-2 gap-4 md:mt-12 lg:grid-cols-4 lg:gap-5"
      >
        {tasks.map((task, index) => (
          <PlanItem
            key={task.art}
            task={task}
            index={index}
            progress={scrollYProgress}
          />
        ))}
      </ul>
    </section>
  );
}
