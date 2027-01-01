#!/usr/bin/env node
/**
 * Packs what people find in the website's mock Open WebUI, one file per item in
 * docs/assets/mock/contents/, into docs/assets/mock/contents.js.
 *
 *   node scripts/mock-contents.js           writes it
 *   node scripts/mock-contents.js --check   fails when it isn't up to date
 *
 * contents/README.md says how the files are written. A mistake in one stops this
 * script: a link to nowhere, a theme that isn't in the gallery, a missing field,
 * an example that can't be read.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const DIR = path.join(ROOT, 'docs', 'assets', 'mock', 'contents');
const OUT = path.join(DIR, '..', 'contents.js');

const PEOPLE = ['You', 'Mia Chen', 'Jonas Weber', 'Priya Nair', 'Leah Novak', 'Omar Haddad', 'Sofia Rossi', 'Kenji Mori', 'Amara Okafor', 'Lucas Meyer', 'Preview Model'];
const SITE = ['home', 'install', 'gallery', 'studio', 'docs', 'submit', 'discussions', 'repo', 'launcher', 'format', 'canvas-fx'];
// What the mock's own files hold besides these
const BUILT_IN = {
  notes: ['palette', 'mia', 'teal', 'fonts', 'ideas', 'checklist'],
  channels: ['general', 'design', 'theme-lab'],
  chats: ['default', 'oklch', 'research', 'fx', 'gradient', 'transparency', 'notes', 'brand', 'digest', 'launch'],
};

const problems = [];
const list = (dir, end) => (fs.existsSync(path.join(DIR, dir)) ? fs.readdirSync(path.join(DIR, dir)).filter((name) => name.endsWith(end)).sort() : []);
const read = (...at) => fs.readFileSync(path.join(DIR, ...at), 'utf8').replace(/\r/g, '');
const split = (text) => (text || '').split(',').map((part) => part.trim()).filter(Boolean);

// '40m', '5h', '12d' in minutes
function minutes(text, where) {
  const m = /^(\d+)([mhd])$/.exec(text || '');
  if (!m) problems.push(`${where}: "${text}" is no age such as 40m, 5h or 12d`);
  return m ? m[1] * { m: 1, h: 60, d: 1440 }[m[2]] : 0;
}
// The lines between two --- at the top, and what follows them
function parse(text, where) {
  const m = /^---\n([\s\S]*?)\n---\n+([\s\S]*)$/.exec(text);
  if (!m) { problems.push(`${where}: no head between two ---`); return [{}, text]; }
  const head = {};
  for (const line of m[1].split('\n')) {
    const at = line.indexOf(':');
    head[line.slice(0, at).trim()] = line.slice(at + 1).trim();
  }
  return [head, m[2].trimEnd()];
}
const base = (name) => name.replace(/\.\w+$/, '');
// Who may see a thing, and who may change it: 'public, team Design write, group Reviewers, Mia Chen', or 'private'.
// Nothing here says so by accident: a thing without this line stops the script
const TEAMS = Object.fromEntries(list('teams', '.md').map((name) => [parse(read('teams', name), name)[0].name, base(name)]));
const GROUPS = { 'Theme editors': 'editors', Reviewers: 'reviewers' }; // in search.js, as Settings shows them
function accessOf(text, where, owner) {
  const out = { open: false, write: false, people: {} };
  if (!text) problems.push(`${where}: "access" is missing. Who may see it?`);
  if (text !== 'private') for (const part of split(text)) {
    const [, kind, name, write] = /^(?:(team|group) )?(.+?)( write)?$/.exec(part);
    const key = kind ? { team: TEAMS, group: GROUPS }[kind][name] : name !== 'Preview Model' && PEOPLE.includes(name) && name !== owner && name;
    if (!kind && name === 'public') { out.open = true; out.write = !!write; } else if (!key) problems.push(`${where}: "${part}" is no access. Teams and groups go by their names, and an owner has it anyway`);
    else out.people[kind ? `${kind}:${key}` : name] = write ? 'write' : 'read';
  }
  return out;
}
function need(head, keys, where) { for (const key of keys) if (!head[key]) problems.push(`${where}: "${key}" is missing`); }
function person(name, where) { if (!PEOPLE.includes(name)) problems.push(`${where}: nobody here is called "${name}"`); return name; }

function shelf(dir, end, read1) {
  return list(dir, end).map((name) => {
    const where = `${dir}/${name}`, [head, body] = read1 ? read1(read(dir, name), where) : parse(read(dir, name), where);
    need(head, ['title', 'by', 'age', 'made'], where);
    const out = { id: base(name), title: head.title, by: person(head.by, where), age: minutes(head.age, where), made: minutes(head.made, where), folder: head.folder || '', access: accessOf(head.access, where, head.by) };
    if (out.made < out.age) problems.push(`${where}: changed before it was made`);
    return [out, head, body, where];
  });
}

const notes = shelf('notes', '.md').map(([out, head, body]) => ({ ...out, tags: split(head.tags), readOnly: head.readOnly === 'yes', md: body }));
const artifacts = shelf('artifacts', '.html', (text, where) => {
  const m = /^<!--\n([\s\S]*?)\n-->\n([\s\S]*)$/.exec(text);
  if (!m) problems.push(`${where}: no comment with its title at the top`);
  return parse(m ? `---\n${m[1]}\n---\n${m[2]}` : text, where);
}).map(([out, , body]) => ({ ...out, html: body }));
const canvases = shelf('canvases', '.json', (text) => { const { nodes, edges, ...head } = JSON.parse(text); return [head, { nodes, edges }]; })
  .map(([out, , body, where]) => {
    const ids = new Set(body.nodes.map((node) => node.id));
    for (const edge of body.edges) if (!ids.has(edge.from) || !ids.has(edge.to)) problems.push(`${where}: an arrow from ${edge.from} to ${edge.to}`);
    return { ...out, ...body };
  });

// ── The workspace ──

const owned = (head, where) => { need(head, ['name', 'by', 'age'], where); return { name: head.name, owner: person(head.by, where), minutes: minutes(head.age, where), access: accessOf(head.access, where, head.by), ...(head.about && { about: head.about }), ...(head.tags && { tags: split(head.tags) }), ...(head.on === 'no' && { on: false }) }; };
const each = (dir, make) => list(dir, '.md').map((name) => { const where = `${dir}/${name}`, [head, body] = parse(read(dir, name), where); return make(owned(head, where), head, body, where); });

const models = each('models', (item, head, body) => ({
  ...item, base: head.base || 'Preview Model', system: body,
  ...(head.temperature && { params: { temperature: Number(head.temperature) } }),
  ...(head.hidden === 'yes' && { hidden: true }),
  knowledge: split(head.knowledge), tools: split(head.tools), skills: split(head.skills),
  prompts: (head.start || '').split('|').map((text) => text.trim()).filter(Boolean).map((text) => ({ title: '', subtitle: '', text })),
}));
// What a router model of Settings > Models answers: `## Model | words` that call for this answer, `Asked:` the one question
// it is for, and `Next:` the follow-ups under it, each of which has an answer in the same file
const routers = list('routers', '.md').map((name) => {
  const where = `routers/${name}`, [head, body] = parse(read('routers', name), where);
  const answers = body.split(/^## /m).filter((text) => text.trim()).map((text) => {
    const [, title, rest] = /^(.*)\n([\s\S]*)$/.exec(text), [model, ...words] = title.split(' | '), take = (label) => (new RegExp(`^${label}: (.+)$`, 'm').exec(rest) || [])[1];
    return { model: model.trim(), ...(words.length && { words: words.join(' | ') }), ...(take('Asked') && { asked: take('Asked') }), next: (take('Next') || '').split(' | ').filter(Boolean), text: rest.replace(/^(Asked|Next): .+$/gm, '').trim() };
  });
  for (const it of answers) {
    if (![...models.map((one) => one.name), 'Preview Model', 'Reasoning Model', 'Local Model'].includes(it.model)) problems.push(`${where}: no model "${it.model}"`);
    for (const q of it.next) if (!answers.some((one) => one.asked === q)) problems.push(`${where}: "${q}" has no answer`);
  }
  return { name: head.name, answers };
});
const prompts = each('prompts', (item, head, body) => ({ ...item, text: body }));
const skills = each('skills', (item, head, body) => ({ ...item, text: body + '\n' }));
const knowledge = fs.readdirSync(path.join(DIR, 'knowledge')).sort().map((slug) => {
  const where = `knowledge/${slug}/_about.md`, [head] = parse(read('knowledge', slug, '_about.md') + '\n', where);
  return { ...owned(head, where), files: fs.readdirSync(path.join(DIR, 'knowledge', slug)).filter((name) => name !== '_about.md').sort().map((name) => ({ name, text: read('knowledge', slug, name) })) };
});
// Tools and functions say what they are in the lines at their top, as Open WebUI reads them. Who made one
// and when is in _about.md. The code of these two isn't packed: the mock gets it from GitHub when it is opened
const FROM_REPO = { theme_designer_pro: 'event-function/theme_designer_pro_event.py', theme_designer_pro_launcher: 'launcher/theme_designer_pro_launcher.py' };
// The fields of a class Valves, as Open WebUI's dialog gets them
const VALVES = `
import ast, json, sys
out = {}
for path in sys.argv[1:]:
    tree, found = ast.parse(open(path, encoding="utf-8").read()), []
    names = {t.id: n.value for n in tree.body if isinstance(n, ast.Assign) for t in n.targets if isinstance(t, ast.Name)}
    value = lambda node: ast.literal_eval(names.get(node.id, node) if isinstance(node, ast.Name) else node)
    for cls in ast.walk(tree):
        if isinstance(cls, ast.ClassDef) and cls.name == "Valves":
            for field in cls.body:
                if isinstance(field, ast.AnnAssign):
                    said = {k.arg: value(k.value) for k in field.value.keywords}
                    found.append({"key": field.target.id, "title": field.target.id.title().replace("_", " "), "type": field.annotation.id,
                                  "default": said["default"], "about": said.get("description", ""), **({"input": said["json_schema_extra"]["input"]} if "json_schema_extra" in said else {})})
    out[path] = found
print(json.dumps(out))
`;
// One whose code isn't in this repository is a file <id>.json with what it says about itself and where its
// code is. scripts/mock-functions.py writes them
const fromElsewhere = (dir, id) => { const file = path.join(DIR, dir, id + '.json'); return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null; };
function plugins(dir) {
  const [made] = parse(read(dir, '_about.md') + '\n', `${dir}/_about.md`);
  const files = Object.keys(made).filter((id) => !fromElsewhere(dir, id)).map((id) => [id, FROM_REPO[id] || path.relative(ROOT, path.join(DIR, dir, id + '.py'))]);
  for (const name of list(dir, '.py')) if (!made[base(name)]) problems.push(`${dir}/${name}: isn't in _about.md`);
  const valves = JSON.parse(execFileSync('python3', ['-c', VALVES, ...files.map(([, file]) => file)], { cwd: ROOT, encoding: 'utf8' }));
  const here = files.map(([id, file]) => {
    const text = fs.readFileSync(path.join(ROOT, file), 'utf8').replace(/\r/g, ''), head = Object.fromEntries([...text.split('"""')[1].matchAll(/^(\w+): (.*)$/gm)].map((m) => [m[1], m[2]]));
    need(head, ['title', 'version', 'description'], file);
    const [about, access] = made[id].split(' | '), [by, age, type] = split(about);
    return { id, name: head.title, owner: person(by, file), minutes: minutes(age, file), about: head.description, version: head.version, valves: valves[file],
      ...(dir === 'tools' && { access: accessOf(access, file, by) }), ...(type && { type }), ...(head.funding_url && { funding: head.funding_url }), ...(FROM_REPO[id] ? { source: file } : { text }) };
  });
  return [...here, ...Object.keys(made).map((id) => [id, fromElsewhere(dir, id)]).filter(([, it]) => it).map(([id, it]) => {
    const where = `${dir}/${id}.json`, [by, age, type, off] = split(made[id]);
    need(it, ['title', 'version', 'description', 'home', 'source'], where);
    return { id, name: it.title, owner: person(by, where), minutes: minutes(age, where), about: it.description, version: it.version, valves: it.valves, type, ...(it.funding && { funding: it.funding }), ...(off && { on: false }), home: it.home, source: it.source };
  })];
}
const tools = plugins('tools'), functions = plugins('functions');

// ── Channels, folders and chats ──

const clock = (hm) => { const [h, m] = hm.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
const channels = list('channels', '.md').map((name) => {
  const where = `channels/${name}`, [head, body] = parse(read('channels', name), where), messages = [];
  need(head, ['people'], where);
  let last = Infinity;
  for (const part of body.split(/^(?=###? .+, \d+d \d\d:\d\d)/m)) {
    const m = /^(###?) (.+?), (\d+)d (\d\d:\d\d)(, pinned)?\n([\s\S]*)$/.exec(part);
    if (!m) { problems.push(`${where}: can't read "${part.slice(0, 60)}"`); continue; }
    const reacts = [], text = m[6].replace(/^\+ (.*)$/m, (all, found) => { for (const one of split(found)) { const [e, n, mine] = one.split(' '); reacts.push({ e, n: Number(n), ...(mine && { mine: true }) }); } return ''; }).trim();
    const said = { who: person(m[2], where), days: Number(m[3]), hm: m[4], t: clock(m[4]), text, reacts, ...(m[5] && { pinned: true }) };
    const at = said.days * 1440 - said.hm.split(':').reduce((h, min) => h * 60 + Number(min), 0);
    if (m[1] === '##') { if (at > last) problems.push(`${where}: "${text.slice(0, 40)}" is older than what stands above it`); last = at; messages.push({ ...said, thread: [] }); } else messages.at(-1).thread.push(said);
  }
  return { name: base(name), people: split(head.people).map((who) => person(who, where)), unread: Number(head.unread || 0), private: head.private === 'yes', ...(head.access && { access: accessOf(head.access, where) }), messages };
});
// The statuses a folder's tasks can have, 'In progress, In review (waiting blue)': Open WebUI's own by name, others with their sign and color
const STATUSES = { Backlog: 'gray', 'To do': 'gray', 'In progress': 'amber', Done: 'violet', Canceled: 'gray' }, GLYPHS = { 'To do': 'todo', 'In progress': 'in_progress' };
function statusesOf(text, where) {
  return split(text).map((part) => {
    const [, name, glyph, color] = /^([^(]+?)(?: \((\w+) (\w+)\))?$/.exec(part) || [];
    if (!name || (!glyph && !STATUSES[name])) problems.push(`${where}: "${part}" is no status`);
    return glyph ? { id: name.toLowerCase().replace(/ /g, '-'), name, glyph, color } : { id: GLYPHS[name] || (name || '').toLowerCase(), name, glyph: GLYPHS[name] || (name || '').toLowerCase(), color: STATUSES[name] };
  });
}
// "Theme work" was there before the others
const folders = list('folders', '.md').sort((a, b) => (b === 'theme-work.md') - (a === 'theme-work.md')).map((name, i) => { const where = `folders/${name}`, [head, body] = parse(read('folders', name), where); need(head, ['name'], where); return { id: base(name), name: head.name, icon: head.icon || '', at: i + 1, summary: head.summary || '', description: body, access: accessOf(head.access, where, 'You'), knowledge: split(head.knowledge), statuses: statusesOf(head.statuses, where) }; });
function chatIn(body, where, asks) {
  const rows = [];
  let next = [];
  for (const part of body.split(new RegExp(`^(?=## (?:${asks}|Preview Model|Next)$)`, 'm'))) {
    const [, who, text] = /^## (.*)\n+([\s\S]*)$/.exec(part) || [];
    if (!who) problems.push(`${where}: can't read "${part.slice(0, 60)}"`);
    else if (who === 'Next') next = text.trim().split('\n').map((line) => line.replace(/^- /, ''));
    else rows.push({ you: who === asks, text: text.trim() });
  }
  return { rows, next };
}
const chats = list('chats', '.md').map((name) => {
  const where = `chats/${name}`, [head, body] = parse(read('chats', name), where);
  need(head, ['title', 'days', 'made'], where);
  return { key: base(name), title: head.title, folder: head.folder || '', days: Number(head.days), made: Number(head.made), ...(head.archived && { archived: true }), ...(head.access && { access: accessOf(head.access, where, 'You') }), ...chatIn(body, where, 'You') };
});
// What others share with the visitor. The keys don't meet those of the visitor's own chats
const shared = list('shared', '.md').map((name) => {
  const where = `shared/${name}`, [head, body] = parse(read('shared', name), where);
  need(head, ['title', 'by', 'days', 'access'], where);
  const access = accessOf(head.access, where, person(head.by, where));
  if (head.by === 'You' || !(access.open || access.people.You)) problems.push(`${where}: it has to be somebody else's, and "access" has to name You or say public`);
  return { key: 'shared-' + base(name), title: head.title, by: head.by, days: Number(head.days), access, ...chatIn(body, where, head.by) };
});

// Chats of the others that they rated, for Settings > Analytics > Feedback. Several models that answer one question stand
// beside each other, and the first one of them was rated: `grade` of 10, `reason` in the words of Open WebUI, `tag`, `comment`
const rated = list('rated', '.md').map((name) => {
  const where = `rated/${name}`, [head, body] = parse(read('rated', name), where);
  need(head, ['title', 'by', 'days', 'grade', 'reason', 'tag'], where);
  const turns = [], names = ['Preview Model', 'Reasoning Model', ...models.map((it) => it.name)];
  for (const part of body.split(/^## /m).filter((text) => text.trim())) {
    const [, who, text] = /^(.*)\n+([\s\S]*)$/.exec(part);
    if (who === head.by) turns.push({ q: text.trim(), answers: [] }); else if (!names.includes(who) || !turns.length) problems.push(`${where}: "${who}" can't stand there`); else turns.at(-1).answers.push({ model: who, text: text.trim() });
  }
  if (!turns[0] || !turns[0].answers.length) problems.push(`${where}: no answer to rate`);
  return { key: 'rated-' + base(name), title: head.title, by: person(head.by, where), days: Number(head.days), grade: Number(head.grade), reason: head.reason, tag: head.tag, comment: head.comment || '', turns };
});
// What is in the many chats that Analytics and the list of a person's chats count, by the model and the title
const askedOf = read('asked.md').split(/^## /m).filter(Boolean).map((part) => {
  const [head, ...rest] = part.split(/^### /m), [, model, title] = /^(.+?): (.+)$/m.exec(head) || [], turns = [];
  if (!title) problems.push(`asked.md: can't read "${head.slice(0, 40)}"`);
  for (const one of rest) { const text = one.slice(one.indexOf('\n')).trim(); if (/^Asked/.test(one)) turns.push({ q: text, answers: [] }); else turns.at(-1).answers.push({ model, text }); }
  return { model, title, turns };
});

// ── Tasks and teams ──

// '## Mia Chen, 1d' starts a comment, '### You, 3h' an answer to it. What stands before them is a task's own text
function saidIn(body, where) {
  const [text, ...said] = body.split(/^(?=###? .+, \d+[mhd]$)/m), comments = [];
  for (const part of said) {
    const [, level, who, age, words] = /^(###?) (.+?), (\d+[mhd])\n([\s\S]*)$/.exec(part), one = { who: person(who, where), age: minutes(age, where), text: words.trim() };
    if (level === '##') comments.push({ ...one, replies: [] }); else comments.at(-1).replies.push(one);
  }
  return [text, comments];
}
const tasks = list('tasks', '.md').map((name) => {
  const where = `tasks/${name}`, [head, body] = parse(read('tasks', name), where);
  need(head, ['title', 'folder', 'number', 'status', 'by', 'age', 'made'], where);
  const [text, comments] = saidIn(body, where);
  const home = folders.find((it) => it.id === head.folder), status = head.status, made = minutes(head.made, where);
  if (!home) problems.push(`${where}: no folder "${head.folder}"`);
  else if (!(home.statuses.length ? home.statuses.map((it) => it.id) : ['backlog', 'todo', 'in_progress', 'done', 'canceled']).includes(status)) problems.push(`${where}: "${home.name}" has no status "${status}"`);
  if (head.priority && !['urgent', 'high', 'medium', 'low'].includes(head.priority)) problems.push(`${where}: "${head.priority}" is no priority`);
  const out = { id: base(name), title: head.title, folder: head.folder, number: Number(head.number), status, priority: head.priority || '', by: person(head.by, where), for: head.for ? person(head.for, where) : '', due: head.due ? Number(head.due) : null,
    tags: split(head.tags), age: minutes(head.age, where), made, since: head.since ? minutes(head.since, where) : made, md: text.trim(), comments };
  if (out.made < out.age || out.made < out.since) problems.push(`${where}: changed before it was made`);
  return out;
}).sort((a, b) => a.made - b.made);
for (const it of tasks) if (tasks.some((other) => other !== it && other.folder === it.folder && other.number === it.number)) problems.push(`tasks/${it.id}: its folder has another #${it.number}`);

// What a team can pin: the folders and the things in the workspace that it has access to
const SHARED = { folders, models, knowledge, prompts, skills, tools };
const teams = list('teams', '.md').map((name) => {
  const where = `teams/${name}`, [head, body] = parse(read('teams', name), where);
  need(head, ['name', 'by', 'made', 'owners'], where);
  const pinned = split(head.pinned).map((text) => {
    const [, one, name] = /^(\w+) (.+)$/.exec(text), kind = one === 'knowledge' ? one : one + 's';
    if (!(SHARED[kind] || []).some((it) => it.name === name && it.access.people['team:' + base(where.slice(6))])) problems.push(`${where}: "${text}" is pinned, but the team has no access to it`);
    return { kind, name };
  });
  const people = (text, role) => split(text).map((who) => ({ who: person(who, where), role }));
  return { id: base(name), name: head.name, code: head.code || '', icon: head.icon || '', parent: head.parent || '', private: head.private === 'yes', made: minutes(head.made, where), about: body, members: [...people(head.owners, 'owner'), ...people(head.members, 'member')], pinned };
}).sort((a, b) => b.made - a.made);
for (const it of teams) if (it.parent && !teams.some((other) => other.id === it.parent)) problems.push(`teams/${it.id}: no team "${it.parent}"`);

// ── Comments on everything else ──

// 'on: note start' or 'on: prompts Review my CSS' says what they are about. A first line with > is the passage, or the box of a canvas.
// Only those who may see a thing can say something about it, and nobody before it was made
const MEMBERS = { editors: ['You', 'Jonas Weber', 'Mia Chen', 'Omar Haddad', 'Sofia Rossi'], reviewers: ['Jonas Weber', 'Priya Nair', 'Amara Okafor'] };
const ABOUT = { note: notes, chat: chats.map((it) => ({ ...it, id: it.key, by: 'You', made: it.made * 1440 })), canvas: canvases, models, prompts, skills, tools, knowledge };
const bare = (text) => text.replace(/\]\([^)]*\)/g, '').replace(/[*`[|\]]|\s+/g, '');
const comments = list('comments', '.md').map((name) => {
  const where = `comments/${name}`, [head, body] = parse(read('comments', name), where), [, kind, id] = /^(\w+) (.+)$/.exec(head.on || '') || [];
  const it = (ABOUT[kind] || []).find((one) => one.id === id || one.name === id), [, said] = saidIn('\n' + body, where);
  if (!it) { problems.push(`${where}: "${head.on}" isn't in here`); return null; }
  const may = (who) => who === (it.by || it.owner) || (it.access && (it.access.open || Object.keys(it.access.people).some((key) => key === who || (MEMBERS[key.slice(6)] || []).includes(who) || (key.startsWith('team:') && teams.find((team) => team.id === key.slice(5)).members.some((m) => m.who === who)))));
  const text = kind === 'note' ? it.md : kind === 'chat' ? it.rows.map((row) => row.text).join('\n') : kind === 'canvas' ? it.nodes.map((node) => node.text).join('\n') : '';
  for (const c of said) {
    const m = /^> (.+)\n+([\s\S]+)$/.exec(c.text);
    if (m) { c.quote = m[1]; c.text = m[2]; if (!bare(text).includes(bare(c.quote))) problems.push(`${where}: "${c.quote}" isn't in it`); }
    for (const one of [c, ...c.replies]) {
      if (!may(one.who)) problems.push(`${where}: ${one.who} can't see it`);
      if (it.made && one.age > it.made) problems.push(`${where}: ${one.who} spoke before it was made`);
    }
    if (c.replies.some((r) => r.age > c.age)) problems.push(`${where}: an answer older than its comment`);
  }
  return { kind, id, list: said };
}).filter(Boolean);

// ── What Open WebUI remembers about the visitor ──

// '## People' is a path, as the page shows them in folders, and '- context, 12d: text' one memory in it
const memories = [];
let path1 = '';
for (const line of read('memories.md').split('\n').filter(Boolean)) {
  const [, folder] = /^## (.+)$/.exec(line) || [], [, type, age, text] = /^- (user|context), (\d+)d: (.+)$/.exec(line) || [];
  if (folder) path1 = folder;
  else if (!text) problems.push(`memories.md: can't read "${line}"`);
  else memories.push({ type, path: path1, days: Number(age), text });
}

// ── The prompts under Settings > System Model ──

// Each has to work in Open WebUI: with what it fills in, and the answer it reads
const NEEDS = {
  'Title Generation Prompt': ['{{MESSAGES', '"title"'], 'Follow Up Generation Prompt': ['{{MESSAGES', '"follow_ups"'], 'Tags Generation Prompt': ['{{MESSAGES', '"tags"'], 'Query Generation Prompt': ['{{MESSAGES', '"queries"'],
  'Autocomplete Generation Prompt': ['{{TYPE}}', '{{PROMPT}}', '"text"'], 'Image Prompt Generation Prompt': ['{{MESSAGES', '"prompt"'], 'Prompt Template': [], 'Tools Function Calling Prompt': ['{{TOOLS}}', '"tool_calls"', '"parameters"'],
};
const systemPrompts = Object.fromEntries(read('system-model.md').split(/^## /m).filter(Boolean).map((text) => [text.slice(0, text.indexOf('\n')), text.slice(text.indexOf('\n')).trim()]));
for (const name of new Set([...Object.keys(NEEDS), ...Object.keys(systemPrompts)])) {
  if (!NEEDS[name] || !systemPrompts[name]) problems.push(`system-model.md: "${name}" is ${NEEDS[name] ? 'missing' : 'no prompt of that page'}`);
  else for (const word of NEEDS[name]) if (!systemPrompts[name].includes(word)) problems.push(`system-model.md: "${name}" has no ${word}`);
}

// ── What is on the machines ──

// machines/<name>/ is what its file browser shows. A document, such as plan.docx.md, is written in Markdown: a .xlsx as a
// table under a heading for each sheet, and what people said in it at its end, as in comments/. `fromRepo` are files of this
// repository, which the mock gets from GitHub once they are opened
const machines = fs.readdirSync(path.join(DIR, 'machines')).sort().map((slug) => {
  const where = `machines/${slug}`, { fromRepo, ages, access, edits = {}, ...it } = JSON.parse(read('machines', slug, '_machine.json')), files = [];
  const mayUse = (who) => who === it.by || !it.of || Object.keys(shared.people).some((key) => key === who || (key.startsWith('team:') && teams.find((team) => team.id === key.slice(5)).members.some((m) => m.who === who)));
  const shared = it.of ? accessOf(access, where, it.by) : null;
  const ageOf = (name) => minutes(ages[name] || ages[''], `${where}/${name}`);
  for (const one of fs.readdirSync(path.join(DIR, 'machines', slug), { recursive: true, withFileTypes: true })) {
    if (!one.isFile() || one.name === '_machine.json') continue;
    const full = path.relative(path.join(DIR, 'machines', slug), path.join(one.parentPath, one.name)).split(path.sep).join('/'), name = full.replace(/\.(docx|xlsx|pptx|pdf)\.md$/, '.$1');
    if (name === full) { files.push({ path: name, age: ageOf(name), text: read('machines', slug, full) }); continue; }
    const [text, said] = saidIn('\n' + read('machines', slug, full), `${where}/${full}`), age = ageOf(name);
    for (const c of said) {
      const m = /^> (.+)\n+([\s\S]+)$/.exec(c.text);
      if (!m) { problems.push(`${where}/${full}: a comment without its passage`); continue; }
      [, c.quote, c.text] = m;
      const [sheet, cell] = c.quote.split('!'), rows = name.endsWith('.xlsx') && (text.split(/^# /m).find((part) => part.startsWith(sheet + '\n')) || '').split('\n').filter((line) => /^\|(?!-)/.test(line));
      const isThere = rows ? /^[A-Z][0-9]+$/.test(cell) && rows[cell.slice(1) - 1] && rows[cell.slice(1) - 1].split('|')[cell.charCodeAt(0) - 64] : text.split(c.quote).length === 2;
      if (!isThere) problems.push(`${where}/${full}: "${c.quote}" isn't in it, or twice`);
      for (const o of [c, ...c.replies]) { if (!mayUse(o.who)) problems.push(`${where}/${full}: ${o.who} can't use this machine`); }
      if (c.replies.some((r) => r.age > c.age)) problems.push(`${where}/${full}: an answer older than its comment`);
    }
    files.push({ path: name, age, text: text.trim() + '\n', comments: said });
  }
  for (const [name, source] of Object.entries(fromRepo)) { if (!fs.existsSync(path.join(ROOT, source))) problems.push(`${where}: no ${source} in this repository`); files.push({ path: name, age: ageOf(name), source, ...(edits[name] && { edit: edits[name] }) }); if (edits[name] && !fs.readFileSync(path.join(ROOT, source), 'utf8').includes(edits[name][0])) problems.push(`${where}: ${source} has no ${edits[name][0]} to change any more`); }
  for (const name of Object.keys(ages)) if (name && !files.some((file) => file.path === name)) problems.push(`${where}: no file ${name}`);
  for (const one of it.sessions) { one.age = minutes(one.age, where); if (!chats.some((chat) => chat.key === one.chat)) problems.push(`${where}: no chat "${one.chat}"`); }
  return { ...it, ...(shared && { access: shared }), files };
});

// ── Everything that points somewhere has to arrive ──

// Drawings of our own, shown by ![what it is](/pictures/name) alone in its line. Nothing in one may run or load anything
const pictures = Object.fromEntries(list('pictures', '.svg').map((name) => {
  const svg = read('pictures', name).replace(/\n\s*/g, ' ').trim();
  if (!/^<svg [^>]*viewBox=/.test(svg) || /<script|<foreignObject|<style|\son\w+=|href="(?!#)|url\((?!#)/i.test(svg)) problems.push(`pictures/${name}: no plain drawing`);
  if (svg.length > 12000) problems.push(`pictures/${name}: ${svg.length} characters, and every page of the mock carries it`);
  return [base(name), 'data:image/svg+xml,' + encodeURIComponent(svg)];
}));
const contents = { pictures, notes, canvases, artifacts, workspace: { models, knowledge, prompts, skills, tools }, functions, channels, folders, chats, shared, tasks, teams, comments, memories, systemPrompts, routers, rated, asked: askedOf, machines, themes: {} };
const known = {
  notes: [...BUILT_IN.notes, ...notes.map((it) => it.id)], canvases: canvases.map((it) => it.id), artifacts: artifacts.map((it) => it.id),
  channels: [...BUILT_IN.channels, ...channels.map((it) => it.name)], chats: [...BUILT_IN.chats, ...chats.map((it) => it.key)], tasks: tasks.map((it) => it.id), teams: teams.map((it) => it.id),
  s: shared.map((it) => it.key), pictures: Object.keys(pictures), workspace: ['models', 'knowledge', 'prompts', 'skills', 'tools'], site: SITE,
};
const themeName = (id) => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'themes', id + '.json'), 'utf8')).name; } catch (e) { return ''; } };
function follow(where, href) {
  const [, kind, id] = /^\/(\w+)\/(.+)$/.exec(href) || [];
  if (kind === 'themes') { contents.themes[id] = themeName(id); if (!contents.themes[id]) problems.push(`${where}: no theme "${id}" in the gallery`); }
  else if (kind === 'palette') { const n = id.split('-').map(Number); if (n.length !== 3 || !(n[0] <= 360 && n[1] <= 150 && n[2] <= 100)) problems.push(`${where}: "${href}" is no hue-chroma-lightness`); }
  else if (!known[kind] || !known[kind].includes(id)) problems.push(`${where}: "${href}" leads nowhere`);
}
const texts = [...[...rated, ...askedOf].map((it) => [`the chat "${it.title}"`, it.turns.flatMap((turn) => [turn.q, ...turn.answers.map((one) => one.text)]).join('\n')]), ...routers.map((it) => [`routers/${it.name}`, it.answers.map((one) => one.text).join('\n')]), ...notes.map((it) => [`notes/${it.id}`, it.md]), ...artifacts.map((it) => [`artifacts/${it.id}`, it.html]), ...[...chats, ...shared].map((it) => [`${it.by ? 'shared' : 'chats'}/${it.key}`, it.rows.map((row) => row.text).join('\n')]),
  ...channels.map((it) => [`channels/${it.name}`, it.messages.flatMap((m) => [m, ...m.thread]).map((m) => m.text).join('\n')]), ...tasks.map((it) => [`tasks/${it.id}`, [it, ...it.comments.flatMap((c) => [c, ...c.replies])].map((m) => m.md || m.text).join('\n')]), ...comments.map((it) => [`comments on ${it.id}`, it.list.flatMap((c) => [c, ...c.replies]).map((c) => c.text).join('\n')]), ...canvases.map((it) => [`canvases/${it.id}`, it.nodes.map((node) => (node.href ? `](${node.href})` : '')).join('\n')])];
for (const [where, text] of texts) {
  for (const m of text.matchAll(/\]\((\/[^)\s]*)\)|data-go="(\/[^"$]*)"|theme: '(\w+)'/g)) follow(where, m[1] || m[2] || `/themes/${m[3]}`);
}
// People copy the examples, so each has to be what it says it is
const examples = [...texts, ...skills.map((it) => [`skills: ${it.name}`, it.text]), ...knowledge.flatMap((it) => it.files.map((file) => [`knowledge: ${file.name}`, file.text]))];
for (const [where, text] of examples) for (const [, kind, code] of text.matchAll(/^```(json|javascript)\n([\s\S]*?)^```/gm)) {
  try { if (kind === 'json') JSON.parse(code); else new vm.Script(code); } catch (e) { problems.push(`${where}: an example can't be read, ${e.message}`); }
}
for (const [where, html] of artifacts.map((it) => [`artifacts/${it.id}`, it.html])) for (const [, code] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
  try { new vm.Script(code); } catch (e) { problems.push(`${where}: its script can't be read, ${e.message}`); }
}
const onShelves = [...BUILT_IN.notes, ...[...notes, ...canvases, ...artifacts].map((it) => it.id)];
for (const id of new Set(onShelves.filter((id, i) => onShelves.indexOf(id) !== i))) problems.push(`Two things in the library are called "${id}"`);
const folderIds = ['theme-work', ...folders.map((it) => it.id)];
for (const it of [...notes, ...canvases, ...artifacts, ...chats]) if (it.folder && !folderIds.includes(it.folder)) problems.push(`"${it.title}": no folder "${it.folder}"`);
const shelves = { tools: [...tools.map((it) => it.name), 'Team Calendar'], skills: skills.map((it) => it.name), knowledge: knowledge.map((it) => it.name) };
for (const it of models) for (const kind of Object.keys(shelves)) for (const name of it[kind]) if (!shelves[kind].includes(name)) problems.push(`models: ${it.name} uses "${name}", which isn't among the ${kind}`);
for (const it of folders) for (const name of it.knowledge) if (!shelves.knowledge.includes(name)) problems.push(`folders/${it.id}: no knowledge "${name}"`);

if (problems.length) {
  console.error(problems.map((text) => '❌ ' + text).join('\n'));
  process.exit(1);
}
const text = `// Written by scripts/mock-contents.js out of the files in contents/. Change those, then run it again\nwindow.TDPMock.contents = ${JSON.stringify(contents, null, 1)};\n`;
const count = [notes, canvases, artifacts, models, knowledge, prompts, skills, tools, functions, channels, folders, chats, shared, tasks, teams, comments, memories, machines, rated].reduce((sum, it) => sum + it.length, 0);
if (process.argv.includes('--check')) {
  if (!fs.existsSync(OUT) || fs.readFileSync(OUT, 'utf8') !== text) { console.error('❌ docs/assets/mock/contents.js is older than the files in contents/, the event function or the Launcher. Run: node scripts/mock-contents.js'); process.exit(1); }
  console.log(`✅ The mock's contents: ${count} items, and every link in them arrives`);
} else {
  fs.writeFileSync(OUT, text);
  console.log(`${count} items, ${Math.round(text.length / 1024)} KB`);
}
