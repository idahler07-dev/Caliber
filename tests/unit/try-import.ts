// Loads an app module if it exists yet, so engine tests written from PLAN.md
// can sit in the repo before the engine is built. A missing module makes the
// suite show as skipped, not failed; once the file lands the tests run.
export async function tryImport<T>(path: string): Promise<T | null> {
  try {
    return (await import(/* @vite-ignore */ path)) as T;
  } catch (err) {
    if (err instanceof Error && /Cannot find|Failed to (load|resolve)|does not exist/i.test(err.message)) {
      return null;
    }
    throw err; // the module exists but is broken: fail loudly
  }
}
