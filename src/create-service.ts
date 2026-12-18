import { API_BASE_URL, type DataSource } from './config.js';
import type { ExerciseService } from './exercise-service.js';
import { createHttpService } from './http-service.js';
import { createMockService, readMockOptions } from './mock-service.js';

export function createService(source: DataSource): ExerciseService {
  switch (source) {
    case 'api':
      return createHttpService(API_BASE_URL);
    case 'mock':
      return createMockService(readMockOptions(window.location.search));
  }
}
