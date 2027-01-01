export function delay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(
        signal.reason instanceof Error
          ? signal.reason
          : new Error(String(signal.reason)),
      );
      return;
    }

    const timerId = setTimeout(() => {
      signal?.removeEventListener('abort', handleAbort);
      resolve();
    }, ms);

    function handleAbort(): void {
      clearTimeout(timerId);
      reject(
        signal?.reason instanceof Error
          ? signal.reason
          : new Error(String(signal?.reason)),
      );
    }

    signal?.addEventListener('abort', handleAbort, { once: true });
  });
}
