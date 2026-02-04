/**
 * Utility functions for waiting / polling.
 */

/** Poll a predicate until it returns true, or timeout */
export async function waitUntil(
  predicate: () => Promise<boolean>,
  timeout = 10000,
  interval = 500,
  message = "Timed out waiting for condition"
): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    if (await predicate()) return;
    await sleep(interval);
  }
  throw new Error(message);
}

/** Simple sleep helper */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Retry an async action up to `retries` times.
 * Useful for flaky UI interactions.
 */
export async function retry<T>(
  action: () => Promise<T>,
  retries = 3,
  delayMs = 1000
): Promise<T> {
  let lastError: Error | undefined;
  for (let i = 0; i < retries; i++) {
    try {
      return await action();
    } catch (err) {
      lastError = err as Error;
      if (i < retries - 1) await sleep(delayMs);
    }
  }
  throw lastError;
}
