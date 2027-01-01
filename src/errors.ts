export class ServiceError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'ServiceError';
  }
}

export class NotFoundError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'NotFoundError';
  }
}

export class HttpError extends ServiceError {
  readonly status: number;

  constructor(status: number, url: string) {
    super(`Сервер відповів ${status} на запит ${url}`);
    this.name = 'HttpError';
    this.status = status;
  }
}

export class NetworkError extends ServiceError {
  constructor(options?: ErrorOptions) {
    super('Немає з’єднання із сервером', options);
    this.name = 'NetworkError';
  }
}

export class ParseError extends ServiceError {
  constructor(
    message = 'Сервер повернув некоректні дані',
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = 'ParseError';
  }
}

export function isAbortError(error: unknown): error is DOMException {
  return (
    error instanceof DOMException &&
    (error.name === 'AbortError' || error.name === 'TimeoutError')
  );
}

export function isTimeoutError(error: unknown): error is DOMException {
  return error instanceof DOMException && error.name === 'TimeoutError';
}

function toError(reason: unknown): Error {
  return reason instanceof Error
    ? reason
    : new DOMException('Aborted', 'AbortError');
}

export function delay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(toError(signal.reason));
      return;
    }

    const timerId = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);

    const onAbort = (): void => {
      clearTimeout(timerId);
      reject(toError(signal?.reason));
    };

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}
