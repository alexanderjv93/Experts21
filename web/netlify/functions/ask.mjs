// The only place that calls Claude. The key is read from ANTHROPIC_API_KEY here and never sent to the browser.
import { handle } from '../../server/handler.mjs';

export default (request) => handle(request);

export const config = {
  path: '/api/ask',
  rateLimit: { windowLimit: 40, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
