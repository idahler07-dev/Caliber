import { afterEach, describe, expect, it, vi } from "vitest";
import { desmosOptions, desmosScriptUrl, loadDesmos, mountDesmos, resetDesmosLoader, type DesmosApi } from "@/lib/sat/desmos";

/* A tiny stand-in for document and window, so the loader runs in Node with Desmos mocked. */
function fakeDom() {
  const scripts: { src: string; async: boolean; dataset: Record<string, string>; onload?: () => void; onerror?: () => void; remove: () => void }[] = [];
  const doc = {
    createElement: () => {
      const s = { src: "", async: false, dataset: {} as Record<string, string>, remove: () => scripts.splice(scripts.indexOf(s), 1) } as (typeof scripts)[number];
      return s;
    },
    head: { appendChild: (s: (typeof scripts)[number]) => scripts.push(s) },
  } as unknown as Document;
  const win = {} as Window & { Desmos?: DesmosApi };
  return { doc, win, scripts };
}

const fakeDesmos = (): DesmosApi => ({
  GraphingCalculator: vi.fn(() => ({ destroy: vi.fn() })),
  ScientificCalculator: vi.fn(() => ({ destroy: vi.fn() })),
});

afterEach(() => resetDesmosLoader());

describe("Desmos loader", () => {
  it("adds one script with the key from the environment, and only once", async () => {
    const { doc, win, scripts } = fakeDom();
    const a = loadDesmos("abcd1234efgh", doc, win);
    const b = loadDesmos("abcd1234efgh", doc, win);
    expect(scripts).toHaveLength(1);
    expect(scripts[0].src).toBe(desmosScriptUrl("abcd1234efgh"));
    expect(scripts[0].src).toMatch(/^https:\/\/www\.desmos\.com\/api\/v1\.11\/calculator\.js\?apiKey=/);
    win.Desmos = fakeDesmos();
    scripts[0].onload?.();
    await expect(a).resolves.toBe(win.Desmos);
    await expect(b).resolves.toBe(win.Desmos);
  });

  it("reuses Desmos when it is already on the page", async () => {
    const { doc, win, scripts } = fakeDom();
    win.Desmos = fakeDesmos();
    await expect(loadDesmos("abcd1234efgh", doc, win)).resolves.toBe(win.Desmos);
    expect(scripts).toHaveLength(0);
  });

  it("rejects when the script fails, and lets a later open try again", async () => {
    const { doc, win, scripts } = fakeDom();
    const first = loadDesmos("abcd1234efgh", doc, win);
    scripts[0].onerror?.();
    await expect(first).rejects.toThrow(/failed/);
    expect(scripts).toHaveLength(0);
    void loadDesmos("abcd1234efgh", doc, win).catch(() => undefined);
    expect(scripts).toHaveLength(1);
  });

  it("rejects when the script loads without Desmos (for example a bad key)", async () => {
    const { doc, win, scripts } = fakeDom();
    const p = loadDesmos("abcd1234efgh", doc, win);
    scripts[0].onload?.();
    await expect(p).rejects.toThrow(/missing/);
  });
});

describe("Desmos setup", () => {
  it("mounts the graphing or scientific calculator with the SAT options", () => {
    const D = fakeDesmos();
    const el = {} as HTMLElement;
    mountDesmos(D, el, "graphing");
    expect(D.GraphingCalculator).toHaveBeenCalledWith(el, desmosOptions("graphing"));
    mountDesmos(D, el, "scientific");
    expect(D.ScientificCalculator).toHaveBeenCalledWith(el, desmosOptions("scientific"));
  });

  it("keeps the keypad and drops folders, images and notes, as on test day", () => {
    expect(desmosOptions("graphing")).toMatchObject({ keypad: true, expressions: true, folders: false, images: false, notes: false });
    expect(desmosOptions("scientific")).toMatchObject({ qwertyKeyboard: true });
  });
});
