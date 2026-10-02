import { getResponse } from 'msw';

import { handlers } from './handlers';

// Runs the mock handlers in-process instead of behind a Service Worker. A worker
// the browser restarts forgets which pages it mocks for and lets requests reach
// the network; a plain fetch cannot drift like that.
export const mockFetch: typeof fetch = async (input, init) => {
  const request = new Request(input, init);
  const response = await getResponse(handlers, request);
  // No handler: let the network fail loudly rather than invent an answer
  return response ?? fetch(request);
};
