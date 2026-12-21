/*
 * Desmos API key (Daler, Dec 20). A Desmos key is public by design: the
 * browser sends it with the calculator script on every page that loads it.
 * NEXT_PUBLIC_DESMOS_API_KEY overrides it when set in Vercel. Desmos's own
 * "powered by desmos" mark stays visible, as their API terms ask: none of the
 * options below hide it.
 */
export const DESMOS_PUBLIC_KEY = "deb18055a50a439d97349f75f7575177";

export function desmosKey(env: string | undefined = process.env.NEXT_PUBLIC_DESMOS_API_KEY || DESMOS_PUBLIC_KEY): string | null {
  const k = env?.trim();
  return k && /^[A-Za-z0-9]{8,64}$/.test(k) ? k : null;
}

export const DESMOS_API_VERSION = "v1.11";

export function desmosScriptUrl(key: string): string {
  return `https://www.desmos.com/api/${DESMOS_API_VERSION}/calculator.js?apiKey=${encodeURIComponent(key)}`;
}

export type CalculatorKind = "desmos" | "builtin";
export function calculatorKind(key: string | null, scriptFailed: boolean): CalculatorKind {
  return key && !scriptFailed ? "desmos" : "builtin";
}

export type CalcMode = "graphing" | "scientific";

/** Digital SAT setup, as in Bluebook: keypad and expressions, no folders, images or notes. */
export function desmosOptions(mode: CalcMode): Record<string, boolean> {
  return mode === "graphing"
    ? { keypad: true, expressions: true, settingsMenu: true, zoomButtons: true, border: false, images: false, folders: false, notes: false, links: false }
    : { qwertyKeyboard: true, border: false };
}

export type DesmosInstance = { destroy: () => void };
export type DesmosApi = {
  GraphingCalculator: (el: HTMLElement, opts?: object) => DesmosInstance;
  ScientificCalculator: (el: HTMLElement, opts?: object) => DesmosInstance;
};

export function mountDesmos(D: DesmosApi, el: HTMLElement, mode: CalcMode): DesmosInstance {
  return mode === "graphing" ? D.GraphingCalculator(el, desmosOptions(mode)) : D.ScientificCalculator(el, desmosOptions(mode));
}

let scriptPromise: Promise<DesmosApi> | null = null;

/** Loads the Desmos script once, only when a calculator is opened. A failed load can be retried. */
export function loadDesmos(key: string, doc: Document = document, win: Window = window): Promise<DesmosApi> {
  const w = win as unknown as { Desmos?: DesmosApi };
  if (w.Desmos) return Promise.resolve(w.Desmos);
  scriptPromise ??= new Promise<DesmosApi>((resolve, reject) => {
    const s = doc.createElement("script");
    s.src = desmosScriptUrl(key);
    s.async = true;
    s.dataset.desmos = "1";
    s.onload = () => {
      if (w.Desmos) resolve(w.Desmos);
      else {
        scriptPromise = null;
        reject(new Error("Desmos missing"));
      }
    };
    s.onerror = () => {
      scriptPromise = null;
      s.remove();
      reject(new Error("Desmos script failed"));
    };
    doc.head.appendChild(s);
  });
  return scriptPromise;
}

/** Test hook: forget a pending load. */
export function resetDesmosLoader() {
  scriptPromise = null;
}
