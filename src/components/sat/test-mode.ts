// The server stores full-length sections separately. Keep the test-day flow
// tied to its own ID on this device, never to an account-wide mode.
export function rememberFullTest(id: string) {
  try {
    localStorage.setItem("caliber:full-test", id);
  } catch {
    // A blocked storage area must not prevent starting a test.
  }
}

export function isFullTest(id: string) {
  try {
    return localStorage.getItem("caliber:full-test") === id;
  } catch {
    return false;
  }
}
