"use client";

import * as React from "react";

/*
 * Tool inputs kept in the page link (?test=IELTS&score=7), so a result can be
 * shared or reloaded. The server render uses the defaults; the link is read
 * after mount, and every change replaces the link without adding history.
 */
export function useUrlState<S extends Record<string, string>>(
  defaults: S,
  valid: { [K in keyof S]?: (v: string) => boolean } = {},
): [S, (patch: Partial<S>) => void] {
  const [state, setState] = React.useState<S>(defaults);
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const read: Partial<S> = {};
    for (const k of Object.keys(defaults) as (keyof S & string)[]) {
      const v = q.get(k);
      if (v != null && v.length <= 40 && (valid[k]?.(v) ?? true)) read[k] = v as S[typeof k];
    }
    if (Object.keys(read).length) setState((s) => ({ ...s, ...read }));
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    if (!ready) return;
    const url = new URL(window.location.href);
    for (const [k, v] of Object.entries(state)) {
      if (v === defaults[k]) url.searchParams.delete(k);
      else url.searchParams.set(k, v);
    }
    window.history.replaceState(window.history.state, "", url);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, state]);

  const update = React.useCallback((patch: Partial<S>) => setState((s) => ({ ...s, ...patch })), []);
  return [state, update];
}
