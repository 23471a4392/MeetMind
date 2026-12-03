import '@testing-library/jest-dom';
import 'fake-indexeddb/auto';

// Mock ResizeObserver for Recharts in JSDOM
class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

globalThis.ResizeObserver = ResizeObserverMock;

// Mock URL.createObjectURL / revokeObjectURL for export tests
if (typeof URL.createObjectURL !== 'function') {
  URL.createObjectURL = () => 'blob:meetmind-test';
}
if (typeof URL.revokeObjectURL !== 'function') {
  URL.revokeObjectURL = () => {};
}
