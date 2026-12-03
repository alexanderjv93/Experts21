import { ask } from './api.js';

const clip = (s, n) => (s.length > n ? `${s.slice(0, n)}\n[cut short]` : s);

// Runs one question through the orchestrator:
// choose experts -> ask them -> they review each other -> combine.
// Each step is its own short call, because Netlify stops a call at 60 seconds.
export async function askTeam({ question, history, signal, onUpdate, askFn = ask }) {
  const base = { question, history };
  const run = { stage: 'Choosing experts', steps: [], text: '', cut: false };
  const push = () => onUpdate({ ...run, steps: run.steps.map((s) => ({ ...s })) });
  push();

  const { plan } = await askFn({ mode: 'route', ...base }, { signal });
  run.restated = plan.restated;

  if (plan.emergency) {
    run.stage = 'Urgent help';
    push();
    const r = await askFn({ mode: 'emergency', ...base }, { signal, onText: (t) => { run.text = t; push(); } });
    Object.assign(run, { text: r.text, cut: r.cut, stage: '' });
    push();
    return run;
  }

  const oneStep = async (id, kind, body) => {
    const step = { id, kind, status: 'working', text: '' };
    run.steps.push(step);
    push();
    try {
      const r = await askFn({ ...body, ...base, agentId: id }, { signal, onText: (t) => { step.text = t; push(); } });
      Object.assign(step, { text: r.text, status: 'done', cut: r.cut });
      push();
      return { id, text: clip(r.text, 19_000) };
    } catch (err) {
      if (signal?.aborted || err.status === 401) throw err;
      Object.assign(step, { status: 'failed', error: err.message });
      push();
      return null;
    }
  };

  const first = plan.checkSecond ? plan.experts.filter((e) => e.id !== 'factcheck') : plan.experts;
  run.stage = 'Experts are answering';
  const answers = (await Promise.all(first.map((e) => oneStep(e.id, 'answer', { mode: 'expert', task: e.task })))).filter(Boolean);
  if (!answers.length) throw new Error(run.steps.find((s) => s.error)?.error ?? 'No expert could answer. Try again.');

  let reviews = [];
  if (plan.needsReview) {
    run.stage = 'Experts are checking each other';
    const ids = [...(answers.length > 1 ? answers.map((a) => a.id) : []), ...(plan.checkSecond ? ['factcheck'] : [])];
    reviews = (await Promise.all(ids.map((id) => oneStep(id, 'review', { mode: 'review', answers })))).filter(Boolean);
  }

  // A failed fact check must be named too, so the answer is not mistaken for a checked one.
  const spoke = new Set([...answers, ...reviews].map((a) => a.id));
  const failed = plan.experts.map((e) => e.id).filter((id) => !spoke.has(id));

  run.stage = 'Combining the answers';
  push();
  const r = await askFn({ mode: 'combine', ...base, answers, reviews, failed }, { signal, onText: (t) => { run.text = t; push(); } });
  Object.assign(run, { text: r.text, cut: r.cut, stage: '' });
  push();
  return run;
}
