import { createHash, timingSafeEqual } from 'node:crypto';
import Anthropic from '@anthropic-ai/sdk';
import { buildRequest, cleanPlan } from './prompts.mjs';
import { BadRequest, parseBody } from './validate.mjs';

// Netlify stops a function at 60 seconds. Stop a little earlier so the page gets a clear message.
const TIME_LIMIT_MS = 54_000;
// Low effort and a token cap keep answers inside that time and keep costs down.
const EFFORT = 'low';
const MAX_TOKENS = 6_000;
// If a safety filter wrongly declines a request, these models let the API retry it on another model.
const FALLBACK_MODELS = new Set(['claude-opus-5-5', 'claude-sonnet-5-5', 'claude-fable-5-2']);

const json = (status, error) => Response.json({ error }, { status, headers: { 'cache-control': 'no-store' } });

const digest = (v) => createHash('sha256').update(v).digest();
const samePassword = (a, b) => timingSafeEqual(digest(a), digest(b));

// The owner's own key comes first. Without one, use Netlify's Claude access.
export function claudeAccess(env) {
  if (env.ANTHROPIC_API_KEY) return { apiKey: env.ANTHROPIC_API_KEY, baseURL: env.ANTHROPIC_BASE_URL };
  if (env.NETLIFY_AI_GATEWAY_KEY && env.NETLIFY_AI_GATEWAY_URL) return { apiKey: env.NETLIFY_AI_GATEWAY_KEY, baseURL: env.NETLIFY_AI_GATEWAY_URL };
  return null;
}

export async function handle(request, { env = process.env, makeClient, timeLimit = TIME_LIMIT_MS } = {}) {
  if (request.method !== 'POST') return json(405, 'Use POST.');

  // Block other websites from using this function through a visitor's browser.
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return json(403, 'Wrong site.');

  if (env.APP_PASSWORD && !samePassword(request.headers.get('x-app-password') ?? '', env.APP_PASSWORD)) {
    return json(401, 'Enter the site password.');
  }
  const access = claudeAccess(env);
  if (!access) {
    // Names only, never values.
    console.error('no Claude access:', ['ANTHROPIC_API_KEY', 'ANTHROPIC_BASE_URL', 'NETLIFY_AI_GATEWAY_KEY', 'NETLIFY_AI_GATEWAY_URL', 'OPENAI_API_KEY'].map((n) => `${n}=${n in env}`).join(' '));
    return json(500, 'No Claude access found in Netlify. Add ANTHROPIC_API_KEY or turn on Netlify AI features, then deploy again.');
  }

  let body;
  try {
    body = parseBody(await request.text());
  } catch (err) {
    if (err instanceof BadRequest) return json(400, err.message);
    throw err;
  }

  const { agent, system, messages, format } = buildRequest(body);
  const client = makeClient?.() ?? new Anthropic({ apiKey: access.apiKey, ...(access.baseURL && { baseURL: access.baseURL }), maxRetries: 1 });
  // Netlify's own Claude access sets ANTHROPIC_BASE_URL and drops beta headers, so the retry is off there.
  const useFallback = FALLBACK_MODELS.has(agent.model) && !access.baseURL;
  const params = {
    model: agent.model,
    max_tokens: MAX_TOKENS,
    thinking: { type: 'adaptive' },
    output_config: { effort: EFFORT, ...(format && { format }) },
    // Caching makes repeat questions to the same expert cheaper.
    system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
    messages,
    ...(useFallback && { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' }),
  };

  const encoder = new TextEncoder();
  let stream;
  const abort = new AbortController();
  return new Response(new ReadableStream({
    async start(controller) {
      let open = true;
      const send = (event) => { if (open) controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`)); };
      let timedOut = false;
      const timer = setTimeout(() => { timedOut = true; abort.abort(); }, timeLimit);
      abort.signal.addEventListener('abort', () => { if (!timedOut) open = false; });
      send({ t: 'start' });
      try {
        const api = useFallback ? client.beta.messages : client.messages;
        stream = api.stream(params, { signal: abort.signal });
        for await (const event of stream) {
          if (body.mode !== 'route' && event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
            send({ t: 'text', v: event.delta.text });
          }
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === 'refusal') {
          send({ t: 'error', v: 'Claude declined to answer this. Try asking it another way.' });
        } else if (body.mode === 'route') {
          if (final.stop_reason === 'max_tokens') throw new Error('plan cut off');
          send({ t: 'plan', v: cleanPlan(final.content.filter((c) => c.type === 'text').map((c) => c.text).join('')) });
          send({ t: 'done' });
        } else {
          send({ t: 'done', cut: final.stop_reason === 'max_tokens' });
        }
      } catch (err) {
        if (timedOut) send({ t: 'timeout' });
        else if (open) send({ t: 'error', v: explain(err) });
      } finally {
        clearTimeout(timer);
        if (open) { open = false; controller.close(); }
      }
    },
    // The person pressed Stop or closed the page: stop paying for the answer.
    cancel() { abort.abort(); },
  }), { headers: { 'content-type': 'application/x-ndjson; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
}

// Plain messages only. Raw errors can hold details the browser should not see.
function explain(err) {
  console.error('ask failed:', err?.name, err?.status ?? '', err?.requestID ?? '');
  if (err instanceof Anthropic.AuthenticationError) return 'Claude rejected the API key. Check ANTHROPIC_API_KEY in Netlify.';
  if (err instanceof Anthropic.PermissionDeniedError) return 'This API key cannot use that model.';
  if (err instanceof Anthropic.RateLimitError) return 'Claude is getting too many requests. Wait a minute and try again.';
  if (err instanceof Anthropic.BadRequestError) return 'Claude could not accept the request. Check that your Claude or Netlify account has credit.';
  if (err instanceof Anthropic.InternalServerError) return 'Claude is busy right now. Try again soon.';
  if (err instanceof Anthropic.APIConnectionError) return 'Could not reach Claude. Try again.';
  return 'Something went wrong. Try again.';
}
