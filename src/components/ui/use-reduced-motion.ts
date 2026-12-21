"use client";

import * as React from "react";

const subscribeMotion = (notify: () => void) => {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};
const readMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
// Keep the first client render consistent with the HTML, then follow the device preference.
export function useReducedMotion(serverDefault = false) {
  return React.useSyncExternalStore(subscribeMotion, readMotion, () => serverDefault);
}
