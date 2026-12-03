import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import agents from '../server/generated/agents.mjs';
import { claudeAccess, handle } from '../server/handler.mjs';
import { buildRequest, cleanPlan } from '../server/prompts.mjs';
import { parseBody } from '../server/validate.mjs';
import { askTeam } from '../src/team.js';

const env = { ANTHROPIC_API_KEY: 'test-key-not-real' };
const post = (body, headers = {}) => new Request('https://site.test/api/ask', { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body), headers });
const chat = { mode: 'chat', agentId: 'finance', messages: [{ role: 'user', content: 'Hi' }] };
const events = async (res) => (await res.text()).trim().split('\n').map((l) => JSON.parse(l));

function fakeClient(text, stop_reason = 'end_turn', calls = []) {
  return () => ({ beta: { messages: { stream: (params) => {
    calls.push(params);
    return {
      async* [Symbol.asyncIterator]() { yield { type: 'content_block_delta', delta: { type: 'text_delta', text } }; },
      finalMessage: async () => ({ stop_reason, content: [{ type: 'text', text }] }),
    };
  } } } });
}

test('every agent file is read with personality, model and knowledge', () => {
  const files = fs.readdirSync(new URL('../../.claude/agents', import.meta.url)).filter((f) => f.endsWith('.md'));
  assert.equal(agents.length, files.length);
  for (const a of agents) {
    assert.ok(a.name && a.personality && a.model.startsWith('claude-'), a.id);
    assert.equal(a.knowledge[0].name, 'docs/decisions.md');
    assert.ok(a.knowledge.some((k) => k.type === 'skill'), a.id);
    assert.ok(a.knowledge.every((k) => k.text.length > 50), a.id);
  }
});

test('the function checks method, site, key and password', async () => {
  assert.equal((await handle(new Request('https://site.test/api/ask'), { env })).status, 405);
  assert.equal((await handle(post(chat, { origin: 'https://evil.test' }), { env })).status, 403);
  assert.equal((await handle(post(chat), { env: {} })).status, 500);
  const locked = { ...env, APP_PASSWORD: 'test-password' };
  assert.equal((await handle(post(chat), { env: locked })).status, 401);
  assert.equal((await handle(post(chat, { 'x-app-password': 'wrong' }), { env: locked })).status, 401);
  assert.equal((await handle(post(chat, { 'x-app-password': 'test-password' }), { env: locked, makeClient: fakeClient('ok') })).status, 200);
});

test('bad input is refused', async () => {
  for (const b of ['nope', {}, { ...chat, agentId: 'x' }, { ...chat, messages: [] }, { ...chat, messages: [{ role: 'system', content: 'x' }] },
    { mode: 'route', question: 'x'.repeat(8001) }, { mode: 'combine', question: 'x', answers: [] }, 'x'.repeat(200_001)]) {
    assert.equal((await handle(post(b), { env })).status, 400);
  }
});

test('a chat streams text and never sends the key', async () => {
  const calls = [];
  const res = await handle(post({ ...chat, model: 'other', system: 'other' }), { env, makeClient: fakeClient('Hello', 'end_turn', calls) });
  const raw = await res.text();
  assert.ok(!raw.includes(env.ANTHROPIC_API_KEY));
  assert.deepEqual(raw.trim().split('\n').map((l) => JSON.parse(l)), [{ t: 'start' }, { t: 'text', v: 'Hello' }, { t: 'done', cut: false }]);
  assert.equal(calls[0].model, 'claude-opus-5-5');
  assert.match(calls[0].system[0].text, /Finance Advisor/);
  assert.match(calls[0].system[0].text, /docs\/decisions\.md/);
});

test('Netlify Claude access is called without beta options', async () => {
  const calls = [];
  const makeClient = () => ({ messages: fakeClient('Hi', 'end_turn', calls)().beta.messages });
  const res = await handle(post(chat), { env: { ...env, ANTHROPIC_BASE_URL: 'https://gateway.test' }, makeClient });
  assert.equal((await events(res)).at(-1).t, 'done');
  assert.equal(calls[0].betas, undefined);
  assert.equal(calls[0].fallbacks, undefined);
});

test('the owner key wins over Netlify access', () => {
  const gw = { NETLIFY_AI_GATEWAY_KEY: 'g', NETLIFY_AI_GATEWAY_URL: 'https://gateway.test' };
  assert.equal(claudeAccess({ ...gw, ANTHROPIC_API_KEY: 'mine' }).apiKey, 'mine');
  assert.deepEqual(claudeAccess(gw), { apiKey: 'g', baseURL: 'https://gateway.test' });
  assert.equal(claudeAccess({}), null);
});

test('refusals, slow answers and unknown errors give plain messages', async () => {
  assert.equal((await events(await handle(post(chat), { env, makeClient: fakeClient('', 'refusal') }))).at(-1).t, 'error');
  const slow = () => ({ beta: { messages: { stream: (p, { signal }) => ({
    async* [Symbol.asyncIterator]() { await new Promise((_, no) => signal.addEventListener('abort', () => no(new Error('aborted')))); },
  }) } } });
  assert.equal((await events(await handle(post(chat), { env, makeClient: slow, timeLimit: 10 }))).at(-1).t, 'timeout');
  const broken = () => { return { beta: { messages: { stream: () => { throw new Error('secret detail'); } } } }; };
  const last = (await events(await handle(post(chat), { env, makeClient: broken }))).at(-1);
  assert.equal(last.t, 'error');
  assert.ok(!last.v.includes('secret'));
});

test('team rules hold: five at most, no repeats, dog advice is fact checked', () => {
  const plan = (experts, extra = {}) => cleanPlan(JSON.stringify({ restated: 'q', emergency: false, needs_review: false, experts: experts.map((id) => ({ id, task: 't' })), ...extra }));
  assert.deepEqual(plan(['finance', 'finance', 'nobody']).experts.map((e) => e.id), ['finance']);
  const dog = plan(['risk', 'legal', 'finance', 'product', 'marketing', 'health']);
  assert.equal(dog.experts.length, 5);
  assert.ok(dog.experts.some((e) => e.id === 'health') && dog.experts.at(-1).id === 'factcheck' && dog.needsReview);
  assert.throws(() => plan([]));
  assert.equal(plan([], { emergency: true }).emergency, true);
});

test('every mode makes a request', () => {
  const q = { question: 'Ads or paid?', history: [] };
  const answers = [{ id: 'finance', text: 'A' }];
  for (const b of [chat, { mode: 'route', ...q }, { mode: 'emergency', ...q }, { mode: 'expert', ...q, agentId: 'finance', task: 't' },
    { mode: 'review', ...q, agentId: 'factcheck', answers }, { mode: 'combine', ...q, answers, failed: ['legal'] }]) {
    const r = buildRequest(parseBody(JSON.stringify(b)));
    assert.ok(r.system.length > 1000 && r.messages.length);
  }
});

const fakeAsk = (plan, log, fail = []) => async (b) => {
  log.push(b);
  if (b.mode === 'route') return { plan };
  if (fail.includes(`${b.mode}:${b.agentId}`)) throw new Error('down');
  return { text: `${b.mode} ${b.agentId ?? ''}`, cut: false };
};

test('a team run routes, asks, reviews and combines, and names failures', async () => {
  const log = [];
  const plan = { emergency: false, needsReview: true, checkSecond: true, experts: ['health', 'legal', 'factcheck'].map((id) => ({ id, task: 't' })) };
  const run = await askTeam({ question: 'q', history: [], onUpdate() {}, askFn: fakeAsk(plan, log, ['expert:legal', 'review:factcheck']) });
  assert.deepEqual(log.map((b) => b.mode), ['route', 'expert', 'expert', 'review', 'combine']);
  assert.deepEqual(log.at(-1).failed, ['legal', 'factcheck']);
  assert.equal(run.text, 'combine ');
});

test('an emergency skips the experts', async () => {
  const log = [];
  await askTeam({ question: 'q', history: [], onUpdate() {}, askFn: fakeAsk({ emergency: true, experts: [] }, log) });
  assert.deepEqual(log.map((b) => b.mode), ['route', 'emergency']);
});
