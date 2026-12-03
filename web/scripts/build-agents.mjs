// Reads the agents and their knowledge from the repo and writes two files:
//   server/generated/agents.mjs  full instructions, used only by the Netlify Function
//   src/generated/roster.json    names, personalities and models, used by the page
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

const web = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repo = path.resolve(web, '..');
const agentsDir = path.join(repo, '.claude/agents');
const skillsDir = path.join(repo, '.claude/skills');

// An agent with "model: inherit" uses DEFAULT_MODEL.
const DEFAULT_MODEL = 'claude-opus-5-5';
const ALIASES = {
  inherit: DEFAULT_MODEL,
  opus: 'claude-opus-5-5',
  sonnet: 'claude-sonnet-5-5',
  haiku: 'claude-haiku-5-5',
  fable: 'claude-fable-5-2',
};
const LABELS = {
  'claude-opus-5-5': 'Claude Opus 5.5',
  'claude-sonnet-5-5': 'Claude Sonnet 5.5',
  'claude-haiku-5-5': 'Claude Haiku 5.5',
  'claude-fable-5-2': 'Claude Fable 5.2',
};

const read = (file) => fs.readFileSync(file, 'utf8');
const matter = (text) => {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  return m ? { data: parse(m[1]) ?? {}, content: m[2] } : { data: {}, content: text };
};
const fail = (message) => { throw new Error(`build-agents: ${message}`); };

function knowledgeFor(id, data, body) {
  const items = [];
  const add = (type, name, file, strip) => {
    if (!fs.existsSync(file)) fail(`${id} needs ${type} "${name}", but ${path.relative(repo, file)} is missing`);
    const text = strip ? matter(read(file)).content : read(file);
    items.push({ type, name, text: text.trim() });
  };

  // 1. Docs listed under "Read first". decisions.md always comes first.
  const section = body.match(/## Read first\s*\n([\s\S]*?)(?=\n## |$)/)?.[1] ?? '';
  const docs = new Set(['docs/decisions.md']);
  for (const m of section.matchAll(/`(docs\/[\w-]+\.md)`/g)) docs.add(m[1]);
  for (const doc of docs) add('doc', doc, path.join(repo, doc), false);

  // 2. Skill folders listed in the agent file.
  for (const skill of data.skills ?? []) add('skill', skill, path.join(skillsDir, skill, 'SKILL.md'), true);

  // 3. Optional extra folder: knowledge/<agent-id>/*.md
  const folder = path.join(repo, 'knowledge', id);
  if (fs.existsSync(folder)) {
    for (const f of fs.readdirSync(folder).filter((n) => n.endsWith('.md')).sort()) {
      add('file', `knowledge/${id}/${f}`, path.join(folder, f), false);
    }
  }
  return items;
}

const agents = fs.readdirSync(agentsDir).filter((f) => f.endsWith('.md')).sort().map((f) => {
  const { data, content } = matter(read(path.join(agentsDir, f)));
  const id = data.name;
  if (id !== f.slice(0, -3)) fail(`${f} has the name "${id}"`);
  if (!data.personality) fail(`${f} has no personality line`);
  const wanted = data.model ?? 'inherit';
  const model = ALIASES[wanted] ?? wanted;
  if (!model.startsWith('claude-')) fail(`${f} has an unknown model "${wanted}"`);
  return {
    id,
    name: content.match(/^# (.+)$/m)?.[1].trim() ?? id,
    description: data.description,
    job: content.match(/\*\*Your job:\*\* (.+?)\.?$/m)?.[1] ?? data.description,
    personality: data.personality,
    color: data.color ?? 'blue',
    model,
    modelLabel: LABELS[model] ?? model,
    instructions: content.trim(),
    knowledge: knowledgeFor(id, data, content),
  };
});

if (!agents.some((a) => a.id === 'orchestrator')) fail('no orchestrator agent found');
const order = (a) => (a.id === 'orchestrator' ? 0 : a.id === 'meta-agent' ? 2 : 1);
agents.sort((a, b) => order(a) - order(b) || a.name.localeCompare(b.name));

const write = (file, text) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
};
write(path.join(web, 'server/generated/agents.mjs'), `export default ${JSON.stringify(agents)};\n`);
write(path.join(web, 'src/generated/roster.json'), JSON.stringify(agents.map(
  ({ instructions, knowledge, ...rest }) => ({ ...rest, knowledge: knowledge.map(({ type, name }) => ({ type, name })) }),
), null, 2));
console.log(`build-agents: ${agents.length} agents, ${agents.reduce((n, a) => n + a.knowledge.length, 0)} knowledge links`);
