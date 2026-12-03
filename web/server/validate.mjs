import { byId, pickable } from './prompts.mjs';

const MODES = ['chat', 'route', 'emergency', 'expert', 'review', 'combine'];
export const MAX_BODY = 200_000;

export class BadRequest extends Error {}
const bad = (message) => { throw new BadRequest(message); };

const text = (v, name, max) => {
  if (typeof v !== 'string' || !v.trim()) bad(`${name} is empty`);
  if (v.length > max) bad(`${name} is too long`);
  return v;
};

const list = (v, name, max) => {
  if (v === undefined) return [];
  if (!Array.isArray(v) || v.length > max) bad(`${name} is not a valid list`);
  return v;
};

const messages = (v, name, max) => list(v, name, max).map((m) => {
  if (m?.role !== 'user' && m?.role !== 'assistant') bad(`${name} has a bad role`);
  return { role: m.role, content: text(m.content, 'message', 20_000) };
});

const answers = (v, name) => list(v, name, 6).map((a) => {
  if (!pickable.includes(a?.id)) bad(`${name} has an unknown expert`);
  return { id: a.id, text: text(a.text, 'answer', 20_000) };
});

// Returns only known fields, so nothing else from the browser reaches Claude.
export function parseBody(raw) {
  if (raw.length > MAX_BODY) bad('That chat is too long. Start a new chat.');
  let b;
  try { b = JSON.parse(raw); } catch { bad('The request is not valid JSON'); }
  if (!b || !MODES.includes(b.mode)) bad('Unknown mode');

  if (b.mode === 'chat') {
    if (!byId.has(b.agentId)) bad('Unknown expert');
    const msgs = messages(b.messages, 'messages', 60);
    if (!msgs.length || msgs[0].role !== 'user' || msgs.at(-1).role !== 'user') bad('Messages must start and end with the owner');
    return { mode: 'chat', agentId: b.agentId, messages: msgs };
  }

  const out = { mode: b.mode, question: text(b.question, 'question', 8_000), history: messages(b.history, 'history', 6) };
  if (b.mode === 'expert' || b.mode === 'review') {
    if (!pickable.includes(b.agentId)) bad('Unknown expert');
    out.agentId = b.agentId;
  }
  if (b.mode === 'expert') out.task = text(b.task, 'task', 2_000);
  if (b.mode === 'review' || b.mode === 'combine') {
    out.answers = answers(b.answers, 'answers');
    if (!out.answers.length) bad('There are no answers yet');
  }
  if (b.mode === 'combine') {
    out.reviews = answers(b.reviews, 'reviews');
    out.failed = list(b.failed, 'failed', 6).map((id) => (pickable.includes(id) ? id : bad('Unknown expert')));
  }
  return out;
}
