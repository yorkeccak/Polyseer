/** Run a task once the browser is idle. Returns a function that cancels it. */
export function onIdle(task: () => void): () => void {
  // Safari has no requestIdleCallback.
  if (typeof window.requestIdleCallback !== 'function') {
    const timer = window.setTimeout(task, 1000);
    return () => window.clearTimeout(timer);
  }
  const handle = window.requestIdleCallback(task, { timeout: 4000 });
  return () => window.cancelIdleCallback(handle);
}
