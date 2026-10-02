import { authHandlers } from './auth';
import { restHandlers } from './rest';

export const handlers = [...authHandlers, ...restHandlers];
