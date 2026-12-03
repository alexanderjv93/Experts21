import { useEffect, useRef, useState } from 'react';
import Markdown from 'react-markdown';
import roster from './generated/roster.json';
import { ask, getPassword, setPassword } from './api.js';
import { askTeam } from './team.js';

const TEAM = 'team';
const byId = Object.fromEntries(roster.map((a) => [a.id, a]));
const orchestrator = byId.orchestrator;

// Keeps the newest messages that fit, starting with one from the owner.
function recent(messages, max) {
  const usable = messages.filter((m) => m.text && !m.error).map((m) => ({ role: m.role, content: m.text.slice(0, 19_000) }));
  const merged = [];
  for (const m of usable) {
    if (merged.at(-1)?.role === m.role) merged[merged.length - 1] = m;
    else merged.push(m);
  }
  let size = 0;
  const kept = [];
  for (const m of merged.reverse()) {
    size += m.content.length;
    if (kept.length >= max || (kept.length && size > 100_000)) break;
    kept.unshift(m);
  }
  while (kept.length && kept[0].role !== 'user') kept.shift();
  return kept;
}

export default function App() {
  const [selected, setSelected] = useState(TEAM);
  const [chats, setChats] = useState({});
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(null);
  const [locked, setLocked] = useState(false);
  const [menu, setMenu] = useState(false);
  const abort = useRef(null);
  const end = useRef(null);

  const messages = chats[selected] ?? [];
  const agent = byId[selected];

  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [chats, selected]);

  const open = (id) => { setSelected(id); setMenu(false); };

  async function send(e) {
    e?.preventDefault();
    const question = draft.trim();
    if (!question || busy) return;
    const target = selected;
    const before = chats[target] ?? [];
    const patch = (fields) => setChats((c) => {
      const all = [...(c[target] ?? [])];
      all[all.length - 1] = { ...all.at(-1), ...fields };
      return { ...c, [target]: all };
    });
    setChats((c) => ({ ...c, [target]: [...before, { role: 'user', text: question }, { role: 'assistant', text: '', pending: true }] }));
    setDraft('');
    setBusy(target);
    abort.current = new AbortController();
    const { signal } = abort.current;
    try {
      if (target === TEAM) {
        await askTeam({ question, history: recent(before, 4), signal, onUpdate: (run) => patch(run) });
        patch({ pending: false });
      } else {
        const r = await ask(
          { mode: 'chat', agentId: target, messages: recent([...before, { role: 'user', text: question }], 40) },
          { signal, onText: (text) => patch({ text }) },
        );
        patch({ text: r.text, cut: r.cut, pending: false });
      }
    } catch (err) {
      patch({ pending: false, stage: '', error: signal.aborted ? 'Stopped.' : err.message });
      if (err.status === 401) { setLocked(true); setDraft(question); }
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="app">
      <button className="menu-button" onClick={() => setMenu(!menu)} aria-expanded={menu}>☰ Experts</button>
      <aside className={menu ? 'sidebar open' : 'sidebar'}>
        <h1>Dog App Experts</h1>
        <button className={`team-button${selected === TEAM ? ' active' : ''}`} onClick={() => open(TEAM)}>
          <strong>Ask the whole team</strong>
          <span>The Orchestrator picks experts and gives one answer.</span>
        </button>
        <nav aria-label="Experts">
          {roster.map((a) => (
            <button key={a.id} className={`agent${selected === a.id ? ' active' : ''}`} onClick={() => open(a.id)}>
              <span className={`dot ${a.color}`} aria-hidden="true" />
              <span>
                <strong>{a.name}</strong>
                <em>{a.personality}</em>
                <small>{a.modelLabel}</small>
              </span>
            </button>
          ))}
        </nav>
      </aside>

      <main>
        <header>
          <div>
            <h2>{agent?.name ?? 'The whole team'}</h2>
            <p>{agent?.description ?? `Led by the ${orchestrator.name}. Uses several Claude calls, so it costs more and takes a few minutes.`}</p>
          </div>
          {messages.length > 0 && !busy && (
            <button className="quiet" onClick={() => setChats((c) => ({ ...c, [selected]: [] }))}>New chat</button>
          )}
        </header>

        <section className="messages" aria-live="polite">
          {!messages.length && <Intro agent={agent} />}
          {messages.map((m, i) => <Message key={i} m={m} name={agent?.name ?? 'The team'} />)}
          <div ref={end} />
        </section>

        {locked
          ? <PasswordForm onDone={() => setLocked(false)} />
          : (
            <form className="composer" onSubmit={send}>
              <textarea
                aria-label="Your question"
                value={draft}
                maxLength={8000}
                rows={2}
                placeholder={agent ? `Ask the ${agent.name}` : 'Ask the whole team'}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) send(e); }}
              />
              {busy
                ? <button type="button" onClick={() => abort.current?.abort()}>Stop</button>
                : <button type="submit" disabled={!draft.trim()}>Send</button>}
            </form>
          )}
        <footer>AI can be wrong. It is not a vet. If a dog may be in danger, call a vet now.</footer>
      </main>
    </div>
  );
}

function Intro({ agent }) {
  if (!agent) return <div className="intro"><p>Ask anything. The Orchestrator picks up to five experts, has them check each other, and writes one answer.</p></div>;
  return (
    <div className="intro">
      <p>{agent.job[0].toUpperCase() + agent.job.slice(1)}.</p>
      <p className="label">What this expert has read</p>
      <ul>{agent.knowledge.map((k) => <li key={k.type + k.name}>{k.name} <small>({k.type})</small></li>)}</ul>
    </div>
  );
}

function Message({ m, name }) {
  if (m.role === 'user') return <div className="message user"><p>{m.text}</p></div>;
  return (
    <div className="message assistant">
      <strong className="who">{name}</strong>
      {m.steps?.map((s, i) => (
        <details key={i} className="step">
          <summary>
            {byId[s.id].name}: {s.kind === 'review' ? 'review' : 'answer'}
            <span className={`status ${s.status}`}>{s.status === 'working' ? 'working…' : s.status}</span>
          </summary>
          {s.text && <Markdown>{s.text}</Markdown>}
          {s.cut && <p className="note">This reply was cut off.</p>}
          {s.error && <p className="note">{s.error}</p>}
        </details>
      ))}
      {m.text && <Markdown>{m.text}</Markdown>}
      {m.pending && !m.error && (m.stage || !m.text) && <p className="note">{m.stage || 'Thinking'}…</p>}
      {m.cut && <p className="note">This answer ran out of time or space. Send “continue” for the rest.</p>}
      {m.error && <p className="error" role="alert">{m.error}</p>}
    </div>
  );
}

function PasswordForm({ onDone }) {
  const [value, setValue] = useState(getPassword());
  return (
    <form className="composer" onSubmit={(e) => { e.preventDefault(); setPassword(value); onDone(); }}>
      <input type="password" aria-label="Site password" placeholder="Site password" value={value} autoFocus onChange={(e) => setValue(e.target.value)} />
      <button type="submit" disabled={!value}>Unlock</button>
    </form>
  );
}
