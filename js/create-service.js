import { API_BASE_URL } from './config.js';
import { createHttpService } from './http-service.js';
import { createMockService, readMockOptions } from './mock-service.js';
export function createService(source) {
    switch (source) {
        case 'api':
            return createHttpService(API_BASE_URL);
        case 'mock':
            return createMockService(readMockOptions(window.location.search));
    }
}
//# sourceMappingURL=create-service.js.map