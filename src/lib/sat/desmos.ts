/** Desmos is only used when a key is configured. The key is public by design (it is sent to the browser). */
export function desmosKey(env: string | undefined = process.env.NEXT_PUBLIC_DESMOS_API_KEY): string | null {
  const k = env?.trim();
  return k && /^[A-Za-z0-9]{8,64}$/.test(k) ? k : null;
}

export function desmosScriptUrl(key: string): string {
  return `https://www.desmos.com/api/v1.11/calculator.js?apiKey=${encodeURIComponent(key)}`;
}

export type CalculatorKind = "desmos" | "builtin";
export function calculatorKind(key: string | null, scriptFailed: boolean): CalculatorKind {
  return key && !scriptFailed ? "desmos" : "builtin";
}
