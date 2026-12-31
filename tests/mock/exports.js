// What leaves the mock (docs/assets/mock/exports.js): the files, by the menus and buttons that write them.
// Their shapes are those that Open WebUI 0.14.3 took in when this was built. EXPORTS=folder keeps the files
const fs = require('fs');
const path = require('path');
const saved = async (t, press) => {
  const [file] = await Promise.all([t.page.waitForEvent('download'), press()]), at = await file.path(), name = file.suggestedFilename(), data = fs.readFileSync(at);
  if (process.env.EXPORTS) fs.copyFileSync(at, path.join(process.env.EXPORTS, name));
  return { name, data, text: data.toString('utf8'), get json() { return JSON.parse(data); } };
};
const choose = (frame, ...labels) => labels.reduce((before, label, i) => before.then(async () => {
  const item = frame.locator('.mi').filter({ hasText: label }).last();
  if (i < labels.length - 1) await item.hover(); else await item.click();
}), Promise.resolve());
const fromSide = async (t, frame, key, what) => {
  await frame.evaluate((k) => { const button = document.querySelector(`.side-item[data-chat="${k}"] .chat-menu-btn`); button.scrollIntoView({ block: 'center' }); button.click(); }, key);
  await frame.hover('.chat-menu [data-sub="download"]');
  return saved(t, () => frame.click(`text=${what}`));
};
const finished = (t, frame) => t.until('the reply', () => frame.evaluate(() => !window.__tdpChat.busy(window.__tdpChat.list)));
const ask = async (t, frame, text) => { await frame.evaluate((q) => window.__tdpChat.send(q, {}), text); await finished(t, frame); };
// Every message knows its parent, and that one it; the one shown last is there
function checkTree(t, { messages, currentId }, title) {
  const all = Object.values(messages);
  t.is(title + ': the last message is there', currentId in messages, true);
  for (const it of all) {
    if (it.parentId !== null) t.is(title + ': the parent knows it', messages[it.parentId].childrenIds.includes(it.id), true);
    it.childrenIds.forEach((id) => t.is(title + ': the child knows it', messages[id].parentId, it.id));
    if (it.parentId !== null && messages[it.parentId].timestamp > it.timestamp) throw new Error(title + ': an answer before its question');
    if (it.role === 'assistant' && !(it.model && it.done && (it.content || it.output))) throw new Error(`${title}: ${JSON.stringify(it).slice(0, 200)}`);
  }
}

module.exports = {
  async 'a chat as JSON: its messages with what was thought, searched and called, from the sidebar and from its tab'(t) {
    const frame = await t.mock(), file = await fromSide(t, frame, 'research', 'Export chat (.json)');
    t.is('its name', /^chat-export-\d{13}\.json$/.test(file.name), true);
    const [it, ...more] = file.json, { messages, currentId } = it.chat.history, all = Object.values(messages), first = all[1];
    t.is('one chat', more.length, 0);
    checkTree(t, it.chat.history, it.title);
    t.is('who speaks', all.map((m) => m.role), ['user', 'assistant', 'user', 'assistant']);
    t.is('the one shown last', currentId, all[3].id);
    t.is('the parts of the answer', first.output.map((o) => o.type), ['reasoning', 'function_call', 'function_call_output', 'function_call', 'function_call_output', 'message']);
    t.is('the search', [first.statusHistory[0].query, first.statusHistory[0].items.length], ['accessible color palette', 3]);
    t.is('the sources', [first.sources.length, /\[1\]\[3\]/.test(first.content)], [3, true]);
    t.is('its table and code', [/\| Pair \| Contrast \| Body text \|\n\| --- \| --- \| --- \|/.test(first.content), /```python\ndef contrast/.test(first.content)], [true, true]);
    t.is('the tags', it.meta.tags, ['color']);
    t.is('seconds, some days ago', it.updated_at < Date.now() / 1000 - 86400 && it.updated_at > Date.now() / 1000 - 9 * 86400, true);
    await frame.evaluate(() => window.__tdpPages.chat('oklch'));
    await frame.evaluate(() => document.querySelector('.nav-chat-menu').click());
    await frame.hover('.chat-menu [data-sub="download"]');
    const text = await saved(t, () => frame.click('text=Plain text (.txt)'));
    t.is('from the tab', [text.name, /^### USER\nHow does the 12-step gray ramp work\?\n\n### ASSISTANT\n/.test(text.text)], ['chat-OKLCH color ramps.txt', true]);
  },
  async 'a chat of your own: its versions, a question that was edited, replies side by side, and a rating'(t) {
    const frame = await t.mock(), last = '.message-listitem:last-child ';
    await frame.evaluate(() => window.__tdpChat.start('Colors of my own'));
    await frame.evaluate(() => window.__tdpOpenChat(document.querySelector('.side-item[data-chat^="own-"]').dataset.chat));
    await ask(t, frame, 'Which <b>hue</b> is calm? 5 < 6 & more');
    await frame.evaluate((l) => { window.__tdpPages.store('composer'); document.querySelector(l + '[data-do="regenerate"]').click(); }, last);
    await choose(frame, 'Try Again').catch(() => frame.locator('text=Try Again').first().click());
    await t.until('two versions', () => frame.evaluate((l) => document.querySelectorAll(l + '.branch').length === 2, last));
    await finished(t, frame);
    await ask(t, frame, 'And a loud one?');
    await frame.evaluate((l) => document.querySelector(l + '.branch:not([hidden]) [data-do="good"]').click(), last);
    // The question before it once more, in other words: what followed the first stays with the first
    await frame.evaluate(() => { const row = [...document.querySelectorAll('.message-listitem')][2]; row.querySelector('[data-do="edit"]').click(); row.querySelector('textarea').value = 'And a loud red?'; row.querySelector('#save-edit-message-button').parentElement.parentElement.querySelector('[data-do="send"]').click(); });
    await finished(t, frame);
    await frame.evaluate(() => Object.assign(window.__tdpMessages.compare, { on: true, more: ['Color Coach'] }));
    await ask(t, frame, 'What do you both say?');
    await frame.click('[data-do="merge"]');
    await finished(t, frame);
    await frame.evaluate(() => { document.querySelectorAll('.side-card')[1].click(); window.__tdpMessages.compare.on = false; });
    await ask(t, frame, 'Thanks');
    const key = await frame.evaluate(() => window.__tdpChat.key()), file = await fromSide(t, frame, key, 'Export chat (.json)'), [it] = file.json, { messages, currentId } = it.chat.history, all = Object.values(messages);
    checkTree(t, it.chat.history, it.title);
    const root = all.find((m) => m.parentId === null), kids = (m) => m.childrenIds.map((id) => messages[id]);
    t.is('what was asked, as it was typed', root.content, 'Which <b>hue</b> is calm? 5 < 6 & more');
    t.is('two answers to it', kids(root).length, 2);
    t.is('what followed the second', kids(kids(root)[1]).map((m) => m.content), ['And a loud one?', 'And a loud red?']);
    t.is('the rating', kids(kids(kids(root)[1])[0])[0].annotation.rating, 1);
    const both = all.find((m) => m.content === 'What do you both say?');
    t.is('two models', [both.models, kids(both).map((m) => [m.model, m.modelName, m.modelIdx])], [['preview-model', 'color-coach'], [['preview-model', 'Preview Model', 0], ['color-coach', 'Color Coach', 1]]]);
    t.is('merged', kids(both).map((m) => Boolean(m.merged && /Put together/.test(m.merged.content))), [false, true]);
    const path = []; for (let m = messages[currentId]; m; m = messages[m.parentId]) path.unshift(m);
    t.is('the way to the last one', path.filter((m) => m.role === 'user').map((m) => m.content), ['Which <b>hue</b> is calm? 5 < 6 & more', 'And a loud red?', 'What do you both say?', 'Thanks']);
    t.is('it goes on after the picked one', path.at(-3).model, 'color-coach');
    t.is('its time', Math.abs(it.updated_at - Date.now() / 1000) < 120, true);
  },
  async 'Export Chats, All Chats, the archived ones and those of a folder. No link leads into the mock'(t) {
    const frame = await t.mock();
    const press = async (tab, label) => { await frame.evaluate((x) => { window.__tdpDialogs.settings(x); }, tab); const button = frame.locator(`.set-main [data-do="row:${label}"]`); await button.waitFor(); return saved(t, () => button.click()); };
    const mine = await press('p:Data Controls', 'Export Chats'), rows = await frame.evaluate(() => [...new Set([...document.querySelectorAll('.side-scroll .side-item[data-chat]')].map((x) => x.dataset.chat))].filter((k) => k !== 'new' && !/:/.test(k)).length);
    t.is('all of yours', [/^chat-export-\d+\.json$/.test(mine.name), mine.json.length], [true, rows]);
    const all = await press('a:Database', 'All Chats');
    t.is('and those of the others', [/^all-chats-export-/.test(all.name), all.json.length], [true, rows + t.contents.shared.length + t.contents.rated.length + await frame.evaluate(() => window.__tdpPages.countedChats().length)]);
    t.is('of several people', new Set(all.json.map((c) => c.user_id)).size > 3, true);
    for (const one of all.json) checkTree(t, one.chat.history, one.title);
    t.is('ids of their own', new Set(all.json.flatMap((c) => [c.id, ...Object.keys(c.chat.history.messages)])).size, all.json.reduce((n, c) => n + 1 + Object.keys(c.chat.history.messages).length, 0));
    t.is('links into the mock', all.text.match(/\]\(\/[^)]*\)/g), null);
    t.is('links to the website', /\]\(https:\/\/silentoplayz\.github\.io\/theme-designer-pro-presets\/studio\/#theme=\w+\.json\)/.test(all.text), true);
    const folder = await frame.evaluate(() => { const box = [...document.querySelectorAll('.side-folder')].find((f) => f.querySelector(':scope > .folder-children > .side-item[data-chat]')); return { name: box.dataset.folder, count: [...box.querySelectorAll('.side-item[data-chat]')].filter((r) => r.closest('.side-folder') === box).length, id: box.dataset.id }; });
    const list = await saved(t, () => frame.evaluate((id) => { const T = window.__tdpPages; T.exports.folder(T.stored('places:folders').list.find((f) => f.id === id)); }, folder.id));
    t.is('a folder', [list.name.startsWith(`folder-${folder.name}-export-`), list.json.length], [true, folder.count]);
    const old = await saved(t, () => frame.evaluate(() => window.__tdpPages.exports.archived()));
    t.is('the archived ones', [old.json.length > 0, old.json.every((c) => c.archived)], [true, true]);
  },
  async 'Users, the configuration and models. Chats and a configuration are not taken in'(t) {
    const frame = await t.mock();
    const at = async (tab, label) => { await frame.evaluate((x) => { window.__tdpDialogs.settings(x); }, tab); const button = frame.locator(`.set-main [data-do="row:${label}"]`); await button.waitFor(); return button; };
    const users = await saved(t, async () => (await at('a:Database', 'Users')).click());
    t.is('the people', [users.name, users.text.split('\n')[0], users.text.split('\n').length > 9], ['users.csv', 'id,name,email,role', true]);
    const config = await saved(t, async () => (await at('a:Database', 'Export Config')).click()), said = config.json;
    t.is('settings', [said['notes.enable'], said['ui.default_user_role'], said['channels.model_response_mode'], typeof said['chat.tool_permissions.enable'], Array.isArray(said['ui.banners'])], [true, 'pending', 'thread', 'boolean', true]);
    // A row that gets another name in Settings would fall out of the file without a word
    t.is('rows that are not in Settings', await frame.evaluate(() => { const T = window.__tdpPages; return T.exports.CONFIG.filter(([page, label]) => T.settingNow(page, label) === undefined).map(([, label]) => label); }), []);
    for (const [tab, label] of [['p:Data Controls', 'Import Chats'], ['a:Database', 'Import Config']]) {
      await (await at(tab, label)).click();
      await t.until('the refusal', () => frame.evaluate(() => /Nothing can be imported here/.test(document.querySelector('.tdp-toasts').innerText)));
      await frame.evaluate(() => document.querySelectorAll('.tdp-toasts > *').forEach((x) => x.remove()));
    }
    await frame.evaluate(() => { window.__tdpDialogs.settings('a:Models'); });
    await frame.locator('.set-main [data-do^="modelsMenu"]').click();
    const models = await saved(t, () => choose(frame, 'Export')), list = models.json;
    t.is('models', [/^models-export-\d+\.json$/.test(models.name), list.some((m) => m.id === 'preview-model' && m.base_model_id === null), list.some((m) => m.base_model_id === 'preview-model' && m.params.system)], [true, true, true]);
  },
  async 'skills as JSON: each brings its SKILL.md, without which Open WebUI refuses it'(t) {
    const frame = await t.open('workspace', { kind: 'skills' });
    await frame.locator('[data-do="createMenu"]').click();
    const file = await saved(t, () => choose(frame, 'Export JSON'));
    t.is('the first file of each', [...new Set(file.json.map((it) => it.files[0].path))], ['SKILL.md']);
    t.is('its name in it', file.json.every((it) => it.files[0].content.startsWith(`---\nname: ${it.name}\n`)), true);
  },
  async 'PDF: as the chat looks, over as many pages as it needs, or only its text'(t) {
    const frame = await t.mock(), pages = (file) => (file.data.toString('latin1').match(/\/Type \/Page /g) || []).length;
    const look = await fromSide(t, frame, 'research', 'PDF document (.pdf)');
    t.is('a picture of it', [look.name, look.text.startsWith('%PDF-1.4'), /\/DCTDecode/.test(look.text), pages(look)], ['chat-Researching colors.pdf', true, true, 1]);
    const long = await saved(t, () => frame.evaluate(() => { window.__tdpPages.exports.note('Long', 'x', Array.from({ length: 90 }, (_, i) => `<p>Line ${i}</p>`).join(''), document.querySelector('.owui')); }));
    t.is('a long one', pages(long) > 1, true);
    await frame.evaluate(() => { const T = window.__tdpPages, was = T.pref; T.pref = (name, start) => (name === 'Chat/Stylized PDF Export' ? false : was(name, start)); });
    const text = await fromSide(t, frame, 'research', 'PDF document (.pdf)');
    t.is('its text', [/\/DCTDecode/.test(text.text), /\(### USER\) Tj/.test(text.text), /\(Find out what makes a palette accessible, then check our teal\.\) Tj/.test(text.text)], [false, true, true]);
    t.is('nothing left behind', await frame.evaluate(() => document.querySelectorAll('html > div').length), 0);
  },
  async 'notes, canvases, artifacts and a calendar'(t) {
    const frame = await t.mock();
    const menuOf = (id) => frame.evaluate((x) => { const T = window.__tdpPages, button = document.querySelector('.nav-chat-menu') || document.body; T.menu(button, T.library.menu(T.library.find(x))()); }, id);
    await menuOf('pick-a-hue');
    const note = await saved(t, () => choose(frame, 'Download', 'Plain text (.md)'));
    t.is('a note', [/\]\(\//.test(note.text), /!\[[^\]]*\]\(data:image\/svg\+xml;base64,/.test(note.text)], [false, true]);
    await menuOf('pick-a-hue');
    const pdf = await saved(t, () => choose(frame, 'Download', 'PDF document (.pdf)'));
    t.is('as a PDF', [/\.pdf$/.test(pdf.name), /\/DCTDecode/.test(pdf.text)], [true, true]);
    const one = t.contents.artifacts.find((it) => /data-go/.test(it.html));
    await menuOf(one.id);
    const page = await saved(t, () => choose(frame, 'Download', 'Web page (.html)'));
    t.is('an artifact', [page.text.startsWith('<!DOCTYPE html>'), page.text.includes(`<title>${one.title}</title>`), page.text.includes("open('https://silentoplayz.github.io/theme-designer-pro-presets/studio/#'")], [true, true, true]);
    await menuOf(one.id);
    const chat = await saved(t, () => choose(frame, 'Download', 'Chat with the page (.json)')), [it] = chat.json;
    checkTree(t, it.chat.history, it.title);
    t.is('the page in a chat', it.chat.messages[1].content.includes('```html\n' + page.text + '\n```'), true);
    // It works on its own, and says nothing in the console
    const alone = await t.context.newPage(), errors = [];
    alone.on('pageerror', (e) => errors.push(e.message));
    await alone.setContent(page.text);
    t.is('on its own', [errors, (await alone.innerText('body')).length > 40, await alone.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--base-900') !== '')], [[], true, true]);
    await alone.close();
    const ics = await saved(t, () => frame.evaluate(() => { const T = window.__tdpPages; T.open('calendar'); const st = T.stored('calendar'); T.exports.calendar(st.calendars[1], st.events.filter((e) => e.calendar === 'team').concat({ id: 'x', title: 'Stand-up; daily, short', start: Date.now(), end: Date.now() + 9e5, repeat: 'weekdays', alert: -1, place: 'Desk', text: 'One\nTwo' })); }));
    t.is('a calendar', [ics.name, /^BEGIN:VCALENDAR\r\n/.test(ics.text), /SUMMARY:Stand-up\\; daily\\, short\r\n/.test(ics.text), /RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR\r\n/.test(ics.text), ics.text.split('\r\n').every((line) => Buffer.byteLength(line) <= 75)], ['Team.ics', true, true, true, true]);
  },
  async 'notes and canvases are not taken in here'(t) {
    let frame = await t.open('library', { section: 'notes' });
    for (const [page, params, menu, row] of [['library', { section: 'notes' }, '[data-do="more"]', 'Import txt/md'], ['canvas', { id: 'layers' }, '.page-view:not([hidden]) [aria-label="More"]', 'Import JSON Canvas']]) {
      frame = await t.open(page, params);
      await frame.locator(menu).filter({ visible: true }).first().click();
      await frame.locator('.mi', { hasText: row }).click();
      await t.until(row, async () => /Nothing can be imported here/.test(await frame.locator('.tdp-toast').last().innerText()));
    }
  },
};
