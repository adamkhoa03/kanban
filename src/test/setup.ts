import '@testing-library/jest-dom/vitest';

import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll } from 'vitest';

import { clearToasts } from '@/lib/toast';
import { resetDb } from '@/mocks/data';

import { server } from './msw/server';

// jsdom has no ResizeObserver; Radix positions popovers and menus with it
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver ??= ResizeObserverStub;

// Nor pointer capture, which Radix menus call on every pointer event
Element.prototype.hasPointerCapture ??= () => false;
Element.prototype.setPointerCapture ??= () => undefined;
Element.prototype.releasePointerCapture ??= () => undefined;

// A request nothing mocks is a test bug, so it fails instead of reaching the network
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));

afterEach(() => {
  cleanup();
  server.resetHandlers();
  resetDb();
  clearToasts();
});

afterAll(() => server.close());
