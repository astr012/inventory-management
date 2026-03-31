import '@testing-library/jest-dom';
import { config } from 'dotenv';

// Load test environment variables first
config({ path: '.env.test.local' });
config({ path: '.env.test' });
config({ path: '.env.local' });

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Mock IntersectionObserver
global.IntersectionObserver = class IntersectionObserver {
  root = null;
  rootMargin = '';
  thresholds = [];
  
  constructor() {}
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() { return []; }
} as any;

// Override DATABASE_URL with TEST_DATABASE_URL if available
if (process.env.TEST_DATABASE_URL) {
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
}