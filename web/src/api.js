export class AskError extends Error {
  constructor(message, status) { super(message); this.status = status; }
}

// Calls the Netlify Function and reads its streamed reply, one JSON event per line.
export async function ask(body, { onText, signal } = {}) {
  const res = await fetch('/api/ask', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-app-password': encodePassword() },
    body: JSON.stringify(body),
    signal,
  });
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    const fallback = res.status === 429 ? 'Too many questions at once. Wait a minute.' : `The server had a problem (${res.status}).`;
    throw new AskError(data?.error ?? fallback, res.status);
  }

  const out = { text: '', plan: null, cut: false, finished: false };
  const decoder = new TextDecoder();
  const reader = res.body.getReader();
  let buffer = '';
  const handle = (line) => {
    if (!line.trim()) return;
    const e = JSON.parse(line);
    if (e.t === 'text') { out.text += e.v; onText?.(out.text); }
    if (e.t === 'plan') out.plan = e.v;
    if (e.t === 'done') { out.finished = true; out.cut = Boolean(e.cut); }
    if (e.t === 'timeout') { out.finished = true; out.cut = true; }
    if (e.t === 'error') throw new AskError(e.v);
  };
  for (;;) {
    const { done, value } = await reader.read();
    buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop();
    lines.forEach(handle);
    if (done) break;
  }
  handle(buffer);
  if (!out.finished) { out.cut = true; }
  if (body.mode === 'route' ? !out.plan : !out.text.trim()) throw new AskError('No answer came back in time. Try again.');
  return out;
}

// Kept only for this browser tab.
const KEY = 'app-password';
export const getPassword = () => sessionStorage.getItem(KEY) ?? '';
export const setPassword = (v) => sessionStorage.setItem(KEY, v);
const encodePassword = () => getPassword().replace(/[^\x20-\x7e]/g, '');
