export class ServiceError extends Error {
    constructor(message, options) {
        super(message, options);
        this.name = 'ServiceError';
    }
}
export class NotFoundError extends Error {
    constructor(message, options) {
        super(message, options);
        this.name = 'NotFoundError';
    }
}
export class HttpError extends ServiceError {
    status;
    constructor(status, url) {
        super(`Сервер відповів ${status} на запит ${url}`);
        this.name = 'HttpError';
        this.status = status;
    }
}
export class NetworkError extends ServiceError {
    constructor(options) {
        super('Немає з’єднання із сервером', options);
        this.name = 'NetworkError';
    }
}
export class ParseError extends ServiceError {
    constructor(message = 'Сервер повернув некоректні дані', options) {
        super(message, options);
        this.name = 'ParseError';
    }
}
export function isAbortError(error) {
    return error instanceof DOMException && (error.name === 'AbortError' || error.name === 'TimeoutError');
}
export function isTimeoutError(error) {
    return error instanceof DOMException && error.name === 'TimeoutError';
}
export function delay(ms, signal) {
    return new Promise((resolve, reject) => {
        if (signal?.aborted) {
            reject(signal.reason ?? new DOMException('Aborted', 'AbortError'));
            return;
        }
        const timerId = setTimeout(() => {
            signal?.removeEventListener('abort', onAbort);
            resolve();
        }, ms);
        const onAbort = () => {
            clearTimeout(timerId);
            reject(signal?.reason ?? new DOMException('Aborted', 'AbortError'));
        };
        signal?.addEventListener('abort', onAbort, { once: true });
    });
}
//# sourceMappingURL=errors.js.map