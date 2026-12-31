// Contains code of Open WebUI, Copyright (c) 2023- Open WebUI Inc. [Created by Timothy Jaeryang Baek]. License: docs/LICENSES.txt
/**
 * Automations, after components/automations/ and AutomationModal.svelte of Open
 * WebUI 0.14.3: the list, the page of one with its runs, and the dialog for a new one.
 *
 * T.scheduled(from, to) lists their runs for the calendar, done and to come.
 */
window.TDPMock.add({
  name: 'automations',
  icons: {
    'auto:dots': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M6.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM12.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM18.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z"></path></svg>',
    'auto:schedule': '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6L12 12L18 12"></path><path d="M21.8883 10.5C21.1645 5.68874 17.013 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C16.1006 22 19.6248 19.5318 21.1679 16"></path><path d="M17 16H21.4C21.7314 16 22 16.2686 22 16.6V21"></path></svg>',
    'auto:date': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5"></path></svg>',
    'auto:code': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M17.25 6.75 22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3-4.5 16.5"></path></svg>',
    'auto:model': '<svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z"></path></svg>',
    'auto:folder': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 12.75V12A2.25 2.25 0 0 1 4.5 9.75h15A2.25 2.25 0 0 1 21.75 12v.75m-8.69-6.44-2.12-2.12a1.5 1.5 0 0 0-1.061-.44H4.5A2.25 2.25 0 0 0 2.25 6v12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9a2.25 2.25 0 0 0-2.25-2.25h-5.379a1.5 1.5 0 0 1-1.06-.44Z"></path></svg>',
    'auto:machine': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M13 17H20"></path><path d="M5 7L10 12L5 17"></path></svg>',
    'auto:status': '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="5.75" stroke="currentColor" stroke-width="1.5"></circle><path d="M8 2.25a5.75 5.75 0 0 1 0 11.5z" fill="currentColor"></path></svg>',
    'auto:time': '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="8" cy="8" r="5.75"></circle><path d="M8 5v3l2 1.5"></path></svg>',
    'auto:sort': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5H20"></path><path d="M4 12H16"></path><path d="M4 19H12"></path></svg>',
    'auto:channel': '<svg aria-hidden="true" stroke-width="1.5" fill="none" stroke="currentColor" stroke-linecap="round" viewBox="0 0 24 24"><path d="M10 3L6 21"></path><path d="M20.5 16H2.5"></path><path d="M22 7H4"></path><path d="M18 3L14 21"></path></svg>',
    'auto:chat': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a5.969 5.969 0 0 1-.474-.065 4.48 4.48 0 0 0 .978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z"></path></svg>',
    'auto:bubble': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 13.8214 2.48697 15.5291 3.33782 17L2.5 21.5L7 20.6622C8.47087 21.513 10.1786 22 12 22Z"></path></svg>',
    'auto:pencil': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14.3632 5.65156L15.8431 4.17157C16.6242 3.39052 17.8905 3.39052 18.6716 4.17157L19.8284 5.32843C20.6095 6.10948 20.6095 7.37581 19.8284 8.15685L18.3484 9.63685M14.3632 5.65156L4.74749 15.2672C4.41542 15.5993 4.21079 16.0376 4.16947 16.5054L3.92738 19.2459C3.87261 19.8659 4.13434 20.1276 4.75408 20.0729L7.49463 19.8308C7.96243 19.7894 8.40074 19.5848 8.73281 19.2527L18.3484 9.63685M14.3632 5.65156L18.3484 9.63685"></path></svg>',
    'auto:edit': '<svg fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125"></path></svg>',
    'auto:copy': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 0 1-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H9.75"></path></svg>',
    'auto:run': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M6.90588 4.53682C6.50592 4.2998 6 4.58808 6 5.05299V18.947C6 19.4119 6.50592 19.7002 6.90588 19.4632L18.629 12.5162C19.0211 12.2838 19.0211 11.7162 18.629 11.4838L6.90588 4.53682Z"></path></svg>',
    'auto:trash': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"></path></svg>',
    'auto:link': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M14 11.9976C14 9.5059 11.683 7 8.85714 7C8.52241 7 7.41904 7.00001 7.14286 7.00001C4.30254 7.00001 2 9.23752 2 11.9976C2 14.376 3.70973 16.3664 6 16.8714C6.36756 16.9525 6.75006 16.9952 7.14286 16.9952"></path><path d="M10 11.9976C10 14.4893 12.317 16.9952 15.1429 16.9952C15.4776 16.9952 16.581 16.9952 16.8571 16.9952C19.6975 16.9952 22 14.7577 22 11.9976C22 9.6192 20.2903 7.62884 18 7.12383C17.6324 7.04278 17.2499 6.99999 16.8571 6.99999"></path></svg>',
    'auto:upload': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 20H18"></path><path d="M12 16V4M12 4L15.5 7.5M12 4L8.5 7.5"></path></svg>',
    'auto:download': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 20H18"></path><path d="M12 4V16M12 16L15.5 12.5M12 16L8.5 12.5"></path></svg>',
    'auto:enable': '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"></path></svg>',
    'auto:disable': '<svg fill="none" aria-hidden="true" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14"></path></svg>',
    'auto:show': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 14C13.1046 14 14 13.1046 14 12C14 10.8954 13.1046 10 12 10C10.8954 10 10 10.8954 10 12C10 13.1046 10.8954 14 12 14Z"></path><path d="M21 12C19.1114 14.991 15.7183 18 12 18C8.2817 18 4.88856 14.991 3 12C5.29855 9.15825 7.99163 6 12 6C16.0084 6 18.7015 9.15825 21 12Z"></path></svg>',
    'auto:owner': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2Z"></path><path d="M4.271 18.346C4.271 18.346 6.50002 15.5 12 15.5C17.5 15.5 19.729 18.346 19.729 18.346"></path><path d="M12 12C13.6569 12 15 10.6569 15 9C15 7.34315 13.6569 6 12 6C10.3431 6 9 7.34315 9 9C9 10.6569 10.3431 12 12 12Z"></path></svg>'
  },
  css: `
.auto-menu { min-width: 9.375rem; }
@layer components {
  .auto-text { field-sizing: content; }
}
`,
  run(T) {
    const { html, icon } = T;
    const KEYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'], WEEK = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];
    const DAY_NAMES = { MO: 'Monday', TU: 'Tuesday', WE: 'Wednesday', TH: 'Thursday', FR: 'Friday', SA: 'Saturday', SU: 'Sunday' };
    const UNITS = { HOURLY: 'hour', DAILY: 'day', WEEKLY: 'week', MONTHLY: 'month' };
    const KINDS = { SCHEDULE: ['Schedule', 'auto:schedule'], ONCE: ['Once', 'auto:date'], CUSTOM: ['Custom', 'auto:code'], WEBHOOK: ['Webhook', 'auto:link'] };

    const ICON_BUTTON = 'relative flex size-6.5 shrink-0 items-center justify-center rounded-full border border-base-100 bg-base-50/60 text-base-500 transition-colors hover:bg-base-100 hover:text-base-900 aria-expanded:bg-base-100 aria-expanded:text-base-900 dark:border-base-850 dark:bg-base-850/50 dark:text-base-400 dark:hover:bg-base-850 dark:hover:text-base-0 dark:aria-expanded:bg-base-850 dark:aria-expanded:text-base-0';
    const ROW = 'flex h-7 items-center gap-2 rounded-lg px-2 transition-colors hover:bg-base-50 dark:hover:bg-base-850/50';
    const LABEL = 'flex w-[5.375rem] shrink-0 items-center gap-1.5 text-xs text-base-500 dark:text-base-400';
    const VALUE = 'text-xs text-base-700 dark:text-base-300';
    const PICK = 'flex w-full min-w-0 items-center text-start text-xs font-normal leading-6 text-base-700 dark:text-base-300';
    const FIELD = 'h-6 bg-transparent px-1 text-xs text-base-700 outline-hidden dark:text-base-300 dark:[color-scheme:dark]';
    const WORD = 'text-xs text-base-400 dark:text-base-500';
    const HEAD = 'mb-1 text-[0.6875rem] text-base-400 dark:text-base-500';
    const MORE = 'text-xs text-base-500 transition hover:text-base-700 dark:hover:text-base-300';
    const SEARCH = 'min-w-0 flex-1 bg-transparent text-[0.8125rem] text-base-800 outline-hidden placeholder:text-base-400 dark:text-base-100 dark:placeholder:text-base-500';

    // ── Schedules ──

    const pad = (n) => String(n).padStart(2, '0');
    const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const say = (d, options) => new Date(d).toLocaleString('en-US', options).replace(/\s/g, ' ');
    const sayTime = (d) => say(d, { hour: 'numeric', minute: '2-digit' });
    const newRule = (more) => ({ kind: 'SCHEDULE', unit: 'DAILY', every: 1, days: [], monthDay: 1, time: '09:00', start: iso(new Date()), day: '', text: '', ...more });
    const startDay = (rule) => KEYS[new Date(rule.start + 'T00:00').getDay()];

    // The text of a custom schedule, and what one says
    function toText(rule) {
      const [hour, minute] = rule.time.split(':').map(Number);
      const start = `DTSTART:${(rule.day || rule.start).replace(/-/g, '')}T${rule.time.replace(':', '')}00`;
      if (rule.kind === 'ONCE') return start + ' RRULE:FREQ=DAILY;COUNT=1';
      return `${start} RRULE:FREQ=${rule.unit}${rule.every > 1 ? ';INTERVAL=' + rule.every : ''}${rule.unit !== 'MONTHLY' && rule.days.length ? ';BYDAY=' + rule.days : ''}${rule.unit === 'MONTHLY' ? ';BYMONTHDAY=' + rule.monthDay : ''}${rule.unit === 'HOURLY' ? '' : ';BYHOUR=' + hour};BYMINUTE=${minute}`;
    }
    function fromText(text) {
      const start = text.match(/DTSTART[^:]*:(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)/i) || [];
      const parts = Object.fromEntries(text.replace(/DTSTART\S*/i, '').replace(/RRULE:|\s/gi, '').split(';').map((p) => p.split('=')));
      const day = start[1] ? start.slice(1, 4).join('-') : iso(new Date()), time = `${pad(parts.BYHOUR || start[4] || 0)}:${pad(parts.BYMINUTE || start[5] || 0)}`;
      if (parts.COUNT === '1') return newRule({ kind: 'ONCE', day, time });
      return UNITS[parts.FREQ] ? newRule({ unit: parts.FREQ, every: Number(parts.INTERVAL) || 1, days: parts.BYDAY ? parts.BYDAY.split(',') : [], monthDay: Number(parts.BYMONTHDAY) || 1, time, start: day }) : null;
    }

    // utils/schedule.ts
    function sayRule(rule) {
      const r = rule.kind === 'CUSTOM' ? fromText(rule.text) : rule;
      if (!r) return rule.text;
      const time = sayTime(`2000-01-01T${r.time}`), days = r.days.map((d) => d[0] + d[1].toLowerCase()).join(', ');
      if (r.kind === 'ONCE') return `Once · ${say(r.day + 'T00:00', { month: 'short', day: 'numeric' })} ${time}`;
      if (r.unit === 'HOURLY') return (r.every === 1 ? 'Hourly' : `Every ${r.every} hours`) + (days && ` · ${days}`);
      if (r.unit === 'MONTHLY') return `Monthly ${r.monthDay} at ${time}`;
      return `${days ? days + ' at' : r.unit === 'DAILY' ? 'Daily at' : 'Weekly at'} ${time}`;
    }
    // The webhook stands among the schedules, always as the last one
    const isTimed = (rule) => rule.kind !== 'WEBHOOK';
    const sayRules = (rules) => [...rules.filter(isTimed).map(sayRule), rules.every(isTimed) ? '' : 'Webhook'].filter(Boolean).join(' + ') || 'None';

    // When a schedule is due from one time to another, at most so often
    function times(rule, from, to, most = Infinity) {
      const r = rule.kind === 'CUSTOM' ? fromText(rule.text) : rule, found = [];
      if (!r || !isTimed(r)) return found;
      const [hour, minute] = r.time.split(':').map(Number), start = new Date((r.kind === 'ONCE' ? r.day : r.start) + 'T00:00');
      for (let d = new Date(Math.max(new Date(from).setHours(0, 0, 0, 0), start)); d < to && found.length < most; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
        const past = Math.round((d - start) / 864e5), key = KEYS[d.getDay()];
        if (r.kind === 'ONCE' ? past > 0
          : r.unit === 'DAILY' ? past % r.every
          : r.unit === 'WEEKLY' ? Math.floor((past + WEEK.indexOf(startDay(r))) / 7) % r.every
          : r.unit === 'MONTHLY' && (d.getDate() !== r.monthDay || ((d.getFullYear() - start.getFullYear()) * 12 + d.getMonth() - start.getMonth()) % r.every)) continue;
        const days = r.days.length ? r.days : r.unit === 'WEEKLY' ? [startDay(r)] : null;
        if (r.kind !== 'ONCE' && r.unit !== 'MONTHLY' && days && !days.includes(key)) continue;
        for (let h = r.unit === 'HOURLY' ? 0 : hour; h < 24; h += r.unit === 'HOURLY' ? r.every : 24) {
          const at = new Date(d).setHours(h, minute);
          if (at >= from && at < to && found.length < most) found.push(at);
        }
      }
      return found;
    }
    const nextRun = (a) => Math.min(...a.rules.flatMap((rule) => times(rule, Date.now(), Date.now() + 400 * 864e5, 1)));

    // ── What is there, with runs before today ──

    const before = (days, time = '00:00') => { const d = new Date(); d.setDate(d.getDate() - days); return d.setHours(...time.split(':'), 0, 0); };
    // One run for each time a schedule was due, the latest first. `failed` is which of them went wrong.
    // The chats of older runs are deleted
    const ran = (rule, chat, failed) => times(rule, new Date(rule.start + 'T00:00').getTime(), Date.now()).reverse().map((at, i) => ({ id: `${chat}-${i}`, at, ...(failed.includes(i) ? { ok: false, error: 'The model did not answer in time' } : { ok: true, chat: i ? '' : chat }) }));
    const monthly = newRule({ unit: 'MONTHLY', monthDay: Math.min(28, new Date(before(14)).getDate()), time: '18:00', start: iso(new Date(before(230))) }), fridays = newRule({ unit: 'WEEKLY', days: ['FR'], time: '16:00', start: iso(new Date(before(330))) });
    const sample = (id, name, prompt, more) => ({ id, name, type: 'prompt', prompt, code: '', model: 'Preview Model', to: { folder: '', channel: '', fresh: true, thread: true }, expires: '', active: true, created: before(20, '14:05'), updated: before(9, '16:40'), runs: [], ...more });
    const st = T.store('automations', {
      query: '', show: '', owner: false, status: '', tab: 'overview', runQuery: '', runStatus: '', oldest: false, drafts: {}, open: {}, form: null, next: 1,
      list: [
        sample('contrast', 'Contrast check of new themes', 'Look at the themes that were added this month and check the contrast of their text.\n\nList every pair of colors below 4.5 to 1.\n\nFor each one, suggest the nearest lightness that passes.\n\nKeep the hue and the chroma as they are.\n\nEnd with a short summary for the team.', {
          rules: [monthly], runs: ran(monthly, 'contrast-check', [1]), created: before(230, '14:05'), access: { open: false, write: false, people: { 'team:accessibility': 'write' } }
        }),
        sample('digest', 'Weekly theme digest', 'Sum up what is new in the gallery this week in five lines. Name the theme you would try first, and why.', {
          rules: [fridays], runs: ran(fridays, 'digest', [9, 31]), created: before(330, '10:20'), access: { open: false, write: false, people: { 'team:design': 'read' } }
        }),
        sample('notes', 'Release notes draft', 'Collect what changed this month and write a draft of the release notes.', {
          rules: [newRule({ unit: 'MONTHLY', time: '16:00', start: iso(new Date(before(20))) })], to: { folder: '', channel: 'design', fresh: true, thread: true }, active: false, access: { open: false, write: false, people: { 'Mia Chen': 'write' } }
        })
      ]
    });
    // The address of a webhook. It leads nowhere in here
    const hookOf = (a) => `https://openwebui.example.com/api/v1/automations/hooks/${a.id}/${a.token}`;
    const newToken = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (n) => n.toString(16).padStart(2, '0')).join('');
    // To the file Open WebUI writes, and from it
    const toForm = (a) => ({
      name: a.name, folder_id: null, is_active: a.active,
      data: { triggers: a.rules.map((rule) => (isTimed(rule) ? { type: 'schedule', rrule: rule.kind === 'CUSTOM' ? rule.text : toText(rule).replace(' RRULE', '\nRRULE') } : { type: 'webhook', allow_get: !!rule.get })),
        action: { type: a.type, [a.type]: a[a.type], model_id: a.model, target: a.to.channel ? { type: 'channel', channel_id: a.to.channel, new_thread: a.to.fresh, reply_in_thread: a.to.thread } : { type: 'chat', new_chat: a.to.fresh } } },
    });
    function fromForm(form) {
      const { triggers = [], action = {} } = form.data || {}, target = action.target || {}, channel = target.type === 'channel' && T.store('places:channels').list[target.channel_id] ? target.channel_id : '';
      const rules = triggers.flatMap((t) => { if (t.type === 'webhook') return [newRule({ kind: 'WEBHOOK', get: !!t.allow_get })]; const text = String(t.rrule || ''); return text ? [fromText(text) || newRule({ kind: 'CUSTOM', text })] : []; });
      return { id: 'automation-' + st.next++, name: String(form.name || 'Automation'), type: action.type === 'code' ? 'code' : 'prompt', prompt: String(action.prompt || ''), code: String(action.code || ''), model: action.model_id || 'Preview Model', rules, expires: '', active: form.is_active !== false,
        to: { folder: '', channel, fresh: channel ? target.new_thread !== false : target.new_chat !== false, thread: target.reply_in_thread !== false }, created: Date.now(), updated: Date.now(), runs: [], token: newToken() };
    }
    function importJson(after) {
      const input = Object.assign(document.createElement('input'), { type: 'file', accept: '.json' });
      input.addEventListener('change', async () => {
        try {
          const data = JSON.parse(await input.files[0].text()), list = Array.isArray(data) ? data : data.automations || [];
          if (!Array.isArray(list)) throw new Error('Invalid JSON format');
          st.list.unshift(...list.map(fromForm));
          after();
          T.toast('Imported automations successfully');
        } catch (e) { T.toast(e.message, 'error'); }
      });
      input.click();
    }
    const byId = (id) => st.list.find((a) => a.id === id);
    T.sharing.automations = { find: byId, closed: 'Private' };
    const EDITED = ['name', 'type', 'prompt', 'code', 'rules', 'expires', 'model', 'to'];
    const copyOf = (a) => JSON.parse(JSON.stringify(Object.fromEntries(EDITED.map((key) => [key, a[key]]))));

    T.scheduled = (from, to) => st.list.flatMap((a) => a.runs.map((run) => ({ start: run.at, chat: run.chat }))
      .concat(a.active ? a.rules.flatMap((rule) => times(rule, Math.max(from, Date.now()), to)).map((start) => ({ start })) : [])
      .filter((run) => run.start >= from && run.start < to).map((run) => ({ ...run, title: a.name, automation: a.id })));

    const sayTarget = (to) => to.channel ? '#' + to.channel : to.folder || (to.fresh ? 'New chat' : 'Ongoing chat');
    function sayAgo(at) {
      const minutes = (Date.now() - at) / 6e4, hours = Math.round(minutes / 60), days = Math.round(minutes / 1440);
      return minutes < 0.75 ? 'a few seconds ago' : minutes < 1.5 ? 'a minute ago' : minutes < 45 ? `${Math.round(minutes)} minutes ago` : minutes < 90 ? 'an hour ago' : hours < 22 ? `${hours} hours ago` : hours < 36 ? 'a day ago' : `${days} days ago`;
    }
    function sayWhen(at) {
      if (!isFinite(at)) return 'Not scheduled';
      return new Date(at).toDateString() === new Date().toDateString() ? `Today at ${sayTime(at)}` : `${say(at, { year: 'numeric', month: '2-digit', day: '2-digit' })} ${sayTime(at)}`;
    }

    function run(a) {
      a.runs.unshift({ id: 'run-' + st.next++, at: Date.now(), ok: true, ...(a.type === 'code' ? { output: 'Done.' } : { chat: 'default' }) });
      T.toast('Automation triggered');
      T.save();
    }
    function remove(a, after) {
      st.list = st.list.filter((x) => x !== a);
      delete st.drafts[a.id];
      T.toast(`Deleted ${a.name}`);
      after();
      T.save();
    }
    const askDelete = (a, after) => T.confirm('Delete automation?', `This will delete ${a.name}.`, () => remove(a, after));

    // ── The list ──

    const found = () => st.list.filter((a) => a.name.toLowerCase().includes(st.query.trim().toLowerCase()) && st.show !== 'shared' && (!st.status || a.active === (st.status === 'active')));
    const filters = () => [
      ['show', 'Show', 'auto:show', [['', 'All'], ['mine', 'Created by you'], ['shared', 'Shared with you']]],
      ...(st.show ? [] : [['owner', 'Owner', 'auto:owner', [[true, T.me]]]]),
      ['status', 'Status', 'auto:run', [['', 'All'], ['active', 'Active'], ['paused', 'Paused']]]
    ];
    const isFiltered = () => Boolean(st.show || st.owner || st.status);

    const listRow = (a) => {
      const last = a.runs.length ? Math.max(...a.runs.map((r) => r.at)) : 0, about = `${sayRules(a.rules)} · ${sayTarget(a.to)}`;
      return html`<div role="presentation" data-open="${a.id}" class="group flex min-h-8 w-full cursor-pointer items-center gap-2 overflow-hidden rounded-xl px-2 py-1 text-start">
        <div class="flex min-w-0 flex-1 items-center gap-2 overflow-hidden">
          <div class="min-w-0"><a href="#" data-tip="${a.name}" class="focus-ring block truncate rounded text-[0.8125rem] leading-5 text-base-800 group-hover:underline focus-visible:underline dark:text-base-200">${a.name}</a></div>
          <div class="hidden min-w-0 md:block"><div data-tip="${about}" class="truncate text-[0.6875rem] leading-5 text-base-400 dark:text-base-600">${about}</div></div>
        </div>
        <div class="flex shrink-0 items-center justify-end gap-2 self-center md:w-28">
          <div class="hidden shrink-0 md:flex">${T.avatar(T.me, 'size-4 shrink-0')}</div>
          <div class="min-w-0"><div data-tip="${last ? say(last, { dateStyle: 'full', timeStyle: 'short' }) : 'Never'}" class="truncate text-[0.6875rem] leading-5 text-base-500 dark:text-base-500">${last ? sayAgo(last) : 'Never'}</div></div>
        </div>
        <div class="flex shrink-0 flex-row items-center gap-1.5 self-center">
          <button type="button" data-gone hidden class="flex size-6 items-center justify-center rounded-lg text-base-400 transition dark:text-base-500" aria-label="Delete" title="Delete">${icon('auto:trash', 'size-4')}</button>
          <button type="button" data-do="row" class="flex size-6 items-center justify-center rounded-lg text-base-400 transition dark:text-base-500" aria-label="More">${icon('auto:dots', 'size-4')}</button>
          <div class="flex h-6 items-center">${T.toggle(a.active, 'Enabled', html`data-do="toggle" data-tip="${a.active ? 'Enabled' : 'Disabled'}"`)}</div>
        </div>
      </div>`;
    };

    const chips = () => html`<div class="flex flex-wrap items-center gap-1 px-1 pb-1.5">
      ${filters().filter(([key]) => st[key]).map(([key, label, , options]) => html`<div class="inline-flex h-6 max-w-full items-center overflow-hidden rounded-full border border-base-100 bg-base-50/60 text-xs dark:border-base-850 dark:bg-base-850/50">
        <span class="flex h-full items-center ps-2 pe-1.5 text-base-500 dark:text-base-400">${label}</span><span class="flex h-full items-center px-1 text-base-400 dark:text-base-500">is</span>
        <button type="button" data-do="filter-chip" class="flex h-full min-w-0 items-center px-1.5 text-base-700 transition-colors hover:bg-base-100 dark:text-base-200 dark:hover:bg-base-800"><span class="truncate">${options.find(([value]) => value === st[key])[1]}</span></button>
        <button type="button" data-clear="${key}" class="flex h-full w-6 shrink-0 items-center justify-center border-s border-base-100 text-base-400 transition-colors hover:bg-base-100 hover:text-base-700 dark:border-base-850 dark:hover:bg-base-800 dark:hover:text-base-200" aria-label="Remove filter">${icon('x', 'size-3')}</button>
      </div>`)}
      <button type="button" data-clear="all" class="flex size-5 items-center justify-center rounded-full text-base-400 transition-colors hover:text-base-600 dark:text-base-500 dark:hover:text-base-300" aria-label="Clear filters" title="Clear filters">${icon('x', 'size-3')}</button>
    </div>`;
    const nothing = () => html`<div class="flex min-h-[calc(100dvh-13rem)] w-full flex-col items-center justify-center"><div class="max-w-sm text-center text-base-900 dark:text-base-100">
      <div class="mb-1.5 text-sm">${st.query || isFiltered() ? 'No results found' : 'No automations found'}</div>
      <div class="text-center text-xs leading-5 text-base-500">${st.query || isFiltered() ? 'Try adjusting your search or filter to find what you are looking for.' : 'Create scheduled prompts that run automatically on a recurring basis.'}</div>
    </div></div>`;
    const searchBox = (key, label) => html`<label class="flex h-full min-w-0 flex-1 items-center gap-2 px-1 text-base-400 dark:text-base-500">${icon('search', 'size-3.5 shrink-0')}<input data-search="${key}" value="${st[key]}" class="${SEARCH}" aria-label="${label}" placeholder="${label}" maxlength="500" autocomplete="off"><button type="button" data-do="clear-search" class="flex size-4 shrink-0 items-center justify-center rounded-full hover:text-base-700 dark:hover:text-base-200" aria-label="Clear search"${st[key] ? '' : T.raw(' hidden')}>${icon('x', 'size-3')}</button></label>`;
    const circle = (act, label, name, on) => html`<button type="button" data-do="${act}" class="${ICON_BUTTON}" aria-label="${label}" title="${label}">${icon(name, name === 'filter' ? 'size-3.75' : 'size-3.5')}<span data-dot class="absolute -end-0.5 -top-0.5 size-1.5 rounded-full bg-base-800 dark:bg-base-100"${on ? '' : T.raw(' hidden')}></span></button>`;

    // What a page shares: the search field, and drawing the rows below it anew
    function bindSearch(root, refresh) {
      T.on(root, 'input', '[data-search]', (input) => { st[input.dataset.search] = input.value; input.nextElementSibling.hidden = !input.value; refresh(); });
      const clear = (input) => { input.value = ''; input.dispatchEvent(new Event('input', { bubbles: true })); input.focus(); };
      T.on(root, 'keydown', '[data-search]', (input, e) => { if (e.key === 'Escape' && input.value) { e.stopPropagation(); clear(input); } });
      T.on(root, 'click', '[data-do="clear-search"]', (b) => clear(b.previousElementSibling));
    }

    function drawList(view, tab) {
      const root = T.el(html`<div class="h-full overflow-y-auto px-2.5 pb-1"><div class="space-y-1">
        <div class="flex h-8 items-center gap-1">${searchBox('query', 'Search Automations')}<div class="flex shrink-0 items-center gap-1">${circle('filter', 'Filter', 'filter', isFiltered())}${circle('more', 'More', 'auto:dots')}${circle('new', 'New automation', 'plus')}</div></div>
        <div data-list></div>
      </div></div>`);
      view.appendChild(root);
      const refresh = () => {
        const rows = found();
        root.querySelector('[data-do="filter"] [data-dot]').hidden = !isFiltered();
        T.fill(root.querySelector('[data-list]'), html`${isFiltered() ? chips() : ''}${rows.length ? html`<div class="gap-y-0.5 grid my-1">${rows.map(listRow)}</div>` : nothing()}`);
        T.save();
      };
      let shifted = false;
      const showGone = () => root.querySelectorAll('[data-gone]').forEach((b) => { b.hidden = !shifted; b.nextElementSibling.hidden = b.parentElement.lastElementChild.hidden = shifted; });
      const go = (id) => { st.tab = 'overview'; T.redraw(tab, { id }); };
      const clear = (keys) => { keys.forEach((key) => { st[key] = key === 'owner' ? false : ''; }); refresh(); root.querySelector('[data-do="filter"]').focus(); };
      const all = (active) => () => { found().forEach((a) => { a.active = active; }); refresh(); };
      const filterMenu = () => filters().map(([key, label, name, options]) => ({
        label, icon: name, value: key === 'owner' ? st.owner && '1' : options.find(([value]) => value === st[key])[1],
        sub: options.map(([value, text]) => ({ label: text, on: st[key] === value, run() { st[key] = key === 'owner' ? !st.owner : value; if (st.show) st.owner = false; refresh(); return true; } }))
      })).concat(isFiltered() ? ['-', { label: 'Clear filters', icon: 'x', run: () => clear(['show', 'owner', 'status']) }] : []);
      const openFilter = () => T.menu(root.querySelector('[data-do="filter"]'), filterMenu);
      const actions = {
        filter: openFilter,
        'filter-chip': openFilter,
        more: (b) => T.menu(b, [{ label: 'Enable All', icon: 'auto:enable', run: all(true) }, { label: 'Disable All', icon: 'auto:disable', run: all(false) }, '-', { label: 'Import JSON', icon: 'auto:upload', run: () => importJson(refresh) },
          { label: 'Export JSON', icon: 'auto:download', run: () => T.library.download(`automations-export-${Date.now()}.json`, JSON.stringify(st.list.map(toForm), null, 2), 'application/json') }]),
        new: (b) => T.menu(b, [{ label: 'Create with chat', icon: 'auto:bubble', run: createWithChat }, { label: 'Create manually', icon: 'auto:pencil', run: () => openForm() }]),
        row(b, a) {
          T.menu(b, [
            { label: 'Edit', icon: 'auto:edit', run: () => go(a.id) },
            { label: 'Clone', icon: 'auto:copy', run: () => openForm({ ...copyOf(a), name: `${a.name} (Clone)` }) },
            { label: 'Run Now', icon: 'auto:run', run: () => { run(a); refresh(); } },
            '-',
            { label: 'Delete', icon: 'auto:trash', run: () => askDelete(a, refresh) }
          ], { align: 'start' });
        },
        toggle(b, a) { a.active = T.flip(b); b.dataset.tip = a.active ? 'Enabled' : 'Disabled'; T.save(); if (st.status) refresh(); }
      };
      // While Shift is held a click deletes without asking
      const shift = (e) => {
        if (!root.isConnected) { ['keydown', 'keyup'].forEach((type) => document.removeEventListener(type, shift)); return; }
        if (e.key !== 'Shift' || (e.type === 'keydown' && e.target.closest?.('input, textarea, [contenteditable=true]'))) return;
        shifted = e.type === 'keydown';
        showGone();
      };
      ['keydown', 'keyup'].forEach((type) => document.addEventListener(type, shift));
      T.on(root, 'click', '[data-do], [data-gone], [data-clear], [data-open]', (hit, e) => {
        e.preventDefault();
        const row = hit.closest('[data-open]');
        if (hit.dataset.gone !== undefined) remove(byId(row.dataset.open), () => { refresh(); showGone(); });
        else if (hit.dataset.clear) clear(hit.dataset.clear === 'all' ? ['show', 'owner', 'status'] : [hit.dataset.clear]);
        else if (actions[hit.dataset.do]) actions[hit.dataset.do](hit, row && byId(row.dataset.open));
        else if (hit === row) go(row.dataset.open);
      });
      bindSearch(root, refresh);
      refresh();
    }

    function createWithChat() {
      T.chat('new');
      const input = document.getElementById('chat-input');
      if (!input) return;
      T.fill(input, html`<p>I want to set up an automation. Ask me what it should do and how often it should run, then create it for me.</p>`);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }

    // ── The fields of one, on its page and in the dialog. d is what is typed in ──

    const daysOf = (rule) => rule.days.length ? rule.days : rule.unit === 'WEEKLY' ? [startDay(rule)] : WEEK;
    const same = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
    function sayDays(rule) {
      const days = daysOf(rule);
      return days.length === 7 ? 'all days' : same(days, WEEK.slice(0, 5)) ? 'weekdays' : same(days, WEEK.slice(5)) ? 'weekends' : WEEK.filter((d) => days.includes(d)).map((d) => d[0] + d[1].toLowerCase()).join(', ');
    }
    const word = (text) => html`<span class="${WORD}">${text}</span>`;
    const dateButton = (key, day, label, cls) => html`<button type="button" data-date="${key}" class="${FIELD} ${cls} cursor-pointer text-start tabular-nums" aria-label="${label}: ${T.sayDate(day)}">${T.sayDate(day)}</button>`;
    const number = (key, value, label) => html`<input type="number" data-rule="${key}" min="1" value="${value}" class="${FIELD} w-7 text-center [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" aria-label="${label}">`;
    const timeField = (rule) => html`${word('at')}<input type="time" data-rule="time" value="${rule.time}" class="${FIELD}" aria-label="Time">`;
    const hookFields = (rule, a) => html`<div class="flex min-h-7 min-w-0 items-center gap-2">${a && a.token && a.rules.some((r) => !isTimed(r)) ? html`<button type="button" data-do="hook" class="min-w-0 truncate text-start font-mono text-[0.6875rem] text-base-700 transition-colors hover:text-base-900 dark:text-base-300 dark:hover:text-base-0" title="Copy">${hookOf(a)}</button><button type="button" data-do="rehook" class="shrink-0 text-xs text-base-400 transition-colors hover:text-base-800 dark:text-base-500 dark:hover:text-base-200">Regenerate</button>` : word('The URL appears once saved.')}</div>
      <div class="flex min-h-7 items-center gap-x-1"><span class="me-1 text-xs text-base-400 dark:text-base-500">Allow GET</span>${T.toggle(!!rule.get, 'Allow GET', html`data-do="get"`)}</div>`;
    const ruleFields = (rule) => rule.kind === 'CUSTOM'
      ? html`<input type="text" data-rule="text" value="${rule.text}" class="${FIELD} -ms-1 min-w-0 flex-1 font-mono text-[0.6875rem] placeholder:text-base-400 dark:placeholder:text-base-600" placeholder="RRULE:FREQ=DAILY;BYHOUR=9;BYMINUTE=0" aria-label="Custom schedule">`
      : rule.kind === 'ONCE' ? html`${dateButton('day', rule.day, 'Date', '-ms-1')}${timeField(rule)}`
      : html`${word('Starting')}${dateButton('start', rule.start, 'Start date')}${word('every')}${number('every', rule.every, 'Interval')}
        <select data-rule="unit" class="${FIELD} cursor-pointer appearance-none" aria-label="Repeat">${Object.entries(UNITS).map(([key, name]) => html`<option value="${key}"${key === rule.unit ? T.raw(' selected') : ''}>${name}${rule.every > 1 ? 's' : ''}</option>`)}</select>
        ${word('on')}${rule.unit === 'MONTHLY' ? html`${word('day')}${number('monthDay', rule.monthDay, 'Day')}` : html`<button type="button" data-do="days" class="${FIELD} text-start" aria-label="Days">${sayDays(rule)}</button>`}${rule.unit === 'HOURLY' ? '' : timeField(rule)}`;
    const triggers = (d, a) => html`${d.rules.map((rule, i) => html`<div data-at="${i}" class="group flex items-start gap-2 rounded-lg px-2 transition-colors hover:bg-base-50 dark:hover:bg-base-850/50">
        <div class="flex h-7 w-[5.375rem] shrink-0 items-center"><button type="button" data-do="kind" class="flex min-w-0 items-center gap-1.5 text-xs text-base-500 transition-colors hover:text-base-800 dark:text-base-400 dark:hover:text-base-200" aria-label="Trigger">${icon(KINDS[rule.kind][1], 'size-3 shrink-0')}<span class="truncate">${KINDS[rule.kind][0]}</span></button></div>
        <div class="min-w-0 flex-1">${isTimed(rule) ? html`<div class="flex min-h-7 flex-wrap items-center gap-x-1">${ruleFields(rule)}</div>` : hookFields(rule, a)}</div>
        <div class="flex h-7 shrink-0 items-center"><button type="button" data-do="remove" data-tip="Remove trigger" class="flex size-5 items-center justify-center rounded text-base-400 opacity-0 transition hover:text-base-800 focus-visible:opacity-100 group-hover:opacity-100 dark:text-base-500 dark:hover:text-base-200" aria-label="Remove trigger">${icon('x', 'size-3')}</button></div>
      </div>`)}
      <button type="button" data-do="add" class="${ROW} w-full text-xs text-base-400 hover:text-base-800 dark:text-base-500 dark:hover:text-base-200">${icon('plus', 'size-3')}Add trigger</button>`;

    const line = (name, label, value) => html`<div class="${ROW}"><span class="${LABEL}">${icon(name, 'size-3 shrink-0')}${label}</span>${value}</div>`;
    const pick = (act, text) => html`<div class="min-w-0 flex-1"><button type="button" data-do="${act}" class="${PICK}"><span class="min-w-0 truncate">${text}</span></button></div>`;
    const instructions = (d) => html`<div class="mt-3 text-[0.6875rem] text-base-400 dark:text-base-500">${d.type === 'code' ? 'Code' : 'Prompt'}</div>
      <div data-prompt class="relative"><textarea data-field="${d.type}" rows="1" class="auto-text mt-1 w-full resize-none overflow-hidden bg-transparent text-xs font-normal leading-relaxed text-base-700 outline-hidden placeholder:text-base-400 dark:text-base-300 dark:placeholder:text-base-500 ${d.type === 'code' ? 'font-mono' : ''}" aria-label="${d.type === 'code' ? 'Code' : 'Instructions'}" placeholder="${d.type === 'code' ? '' : 'Enter prompt here.'}">${d[d.type]}</textarea></div>`;
    const fields = (d, active, first, a) => html`
      <div class="${first} ${HEAD}">Triggers</div>
      <div class="-mx-2"><div data-triggers>${triggers(d, a)}</div>${line('auto:date', 'Expires', html`<div class="flex min-w-0 flex-1 items-center gap-1"><input type="datetime-local" data-field="expires" value="${d.expires}" class="min-w-0 flex-1 bg-transparent text-xs text-base-700 outline-hidden dark:text-base-300 dark:[color-scheme:dark]" aria-label="Expires"><button type="button" data-do="forever" class="flex size-4 shrink-0 items-center justify-center rounded-full text-base-400 hover:text-base-700 dark:hover:text-base-200" aria-label="Clear"${d.expires ? '' : T.raw(' hidden')}>${icon('x', 'size-3')}</button></div>`)}</div>
      <div class="mt-6 ${HEAD}">Action</div>
      <div class="-mx-2">${line('auto:code', 'Action', pick('type', d.type === 'code' ? 'Code' : 'Prompt'))}</div>
      <div data-text>${instructions(d)}</div>
      <div class="mt-6 ${HEAD}">Properties</div>
      <div class="-mx-2">
        ${line('auto:status', 'Status', html`<span data-active class="min-w-0 truncate ${VALUE}">${active ? 'Active' : 'Paused'}</span>${T.toggle(active, active ? 'Active' : 'Paused', html`data-do="active"`)}`)}
        ${line('auto:model', 'Model', pick('model', d.model || 'Select model'))}
        ${line('auto:folder', 'Destination', pick('to', sayTarget(d.to)))}
        ${line('auto:machine', 'Machine', '')}
      </div>`;

    // Menus and fields write into d and say so with changed()
    function bindFields(root, d, changed, a) {
      const at = (el) => d.rules[el.closest('[data-at]').dataset.at];
      // Draws the triggers anew, and gives the focus to the field that stands where one was
      const redraw = (field) => {
        const key = field && ['do', 'date', 'rule'].find((name) => field.dataset[name]);
        const again = key && `[data-at="${field.closest('[data-at]').dataset.at}"] [data-${key}="${field.dataset[key]}"]`;
        T.fill(root.querySelector('[data-triggers]'), triggers(d, a));
        if (again) root.querySelector(again).focus();
        changed();
      };
      const label = (act, text) => { root.querySelector(`[data-do="${act}"] span`).textContent = text; changed(); };
      const actions = {
        add() { d.rules.splice(d.rules.filter(isTimed).length, 0, newRule()); redraw(); },
        hook: () => T.copy(hookOf(a), 'Copied'),
        rehook() { a.token = newToken(); redraw(); T.toast('New URL created. The old one no longer works.'); },
        get(b) { at(b).get = T.flip(b); changed(); },
        remove(b) { d.rules.splice(b.closest('[data-at]').dataset.at, 1); redraw(); root.querySelector('[data-do="add"]').focus(); },
        kind(b) {
          const rule = at(b);
          // One webhook is enough
          T.menu(b, Object.entries(KINDS).filter(([kind]) => kind !== 'WEBHOOK' || !isTimed(rule) || (T.has('Automation Webhooks') && d.rules.every(isTimed))).map(([kind, [name, image]]) => ({ label: name, icon: image, on: kind === rule.kind, run() {
            if (kind === rule.kind) return;
            if (kind === 'WEBHOOK') { d.rules.splice(d.rules.indexOf(rule), 1); d.rules.push(newRule({ kind })); redraw(); return; }
            if (kind === 'CUSTOM') rule.text = toText(rule);
            const soon = new Date(Date.now() + 3e5);
            if (kind === 'ONCE') Object.assign(rule, { day: iso(soon), time: `${pad(soon.getHours())}:${pad(soon.getMinutes())}` });
            rule.kind = kind;
            redraw(b);
          } })), { align: 'start', cls: 'auto-menu' });
        },
        days(b) {
          const rule = at(b);
          T.menu(b, () => WEEK.map((key) => ({ label: DAY_NAMES[key], on: daysOf(rule).includes(key), run() {
            const days = daysOf(rule), next = days.includes(key) ? days.filter((x) => x !== key) : days.concat(key);
            if (next.length) rule.days = same(next, daysOf({ ...rule, days: [] })) ? [] : WEEK.filter((x) => next.includes(x));
            b.textContent = sayDays(rule);
            changed();
            return true;
          } })), { align: 'start', cls: 'auto-menu' });
        },
        forever(b) { d.expires = b.previousElementSibling.value = ''; b.hidden = true; changed(); },
        type: (b) => T.menu(b, ['prompt', 'code'].map((type) => ({ label: type === 'code' ? 'Code' : 'Prompt', on: d.type === type, run() { d.type = type; T.fill(root.querySelector('[data-text]'), instructions(d)); label('type', type === 'code' ? 'Code' : 'Prompt'); } })), { align: 'start', cls: 'auto-menu' }),
        model: (b) => T.popup(b, (box) => modelMenu(box, d.model, (name) => { d.model = name; label('model', name); }), { align: 'start', cls: 'flex flex-col w-72 p-0.5' }),
        to: (b) => T.popup(b, (box) => targetMenu(box, d.to, () => label('to', sayTarget(d.to))), { align: 'start', cls: 'w-72 max-h-72 overflow-hidden p-0.5' })
      };
      T.on(root, 'click', '[data-do]', (b) => { if (actions[b.dataset.do]) actions[b.dataset.do](b); });
      T.on(root, 'click', '[data-date]', (b) => T.pickDate(b, at(b)[b.dataset.date], (day) => { at(b)[b.dataset.date] = day; redraw(b); }, { min: b.dataset.date === 'day' ? iso(new Date()) : '' }));
      T.on(root, 'input', '[data-rule]', (input) => {
        const rule = at(input), key = input.dataset.rule;
        if (key === 'time' && !input.value) return;
        rule[key] = key === 'every' ? Math.max(1, parseInt(input.value, 10) || 1) : key === 'monthDay' ? Math.min(31, Math.max(1, parseInt(input.value, 10) || 1)) : input.value;
        if (key === 'unit') redraw(input);
        if (key === 'every') input.parentNode.querySelectorAll('option').forEach((o) => { o.textContent = UNITS[o.value] + (rule.every > 1 ? 's' : ''); });
        changed();
      });
      T.on(root, 'input', '[data-field]', (input) => {
        d[input.dataset.field] = input.value;
        if (input.type === 'datetime-local') input.nextElementSibling.hidden = !input.value;
        if (input.matches('textarea')) grow(input);
        changed();
      });
    }
    // For browsers without field-sizing
    function grow(text) { text.style.height = ''; if (text.scrollHeight) text.style.height = text.scrollHeight + 'px'; }

    function modelMenu(box, model, onPick) {
      const logo = document.querySelector('.brand-dot img');
      T.fill(box, html`<div class="flex items-center gap-1.5 px-2 py-1">${icon('search', 'size-3.5')}<input class="w-full text-[0.8125rem] bg-transparent outline-hidden" placeholder="Search a model" aria-label="Search a model" autocomplete="off"></div>
        <div class="overflow-y-auto scrollbar-thin max-h-60"><div class="px-2 text-[0.6875rem] text-base-500 py-0.5">Models</div><div data-models></div></div>`);
      const input = box.querySelector('input');
      const draw = () => {
        const names = T.models().map((it) => it.name).filter((name) => name.toLowerCase().includes(input.value.trim().toLowerCase()));
        T.fill(box.querySelector('[data-models]'), names.length ? names.map((name) => html`<button type="button" data-model="${name}" class="h-[1.6875rem] px-2 rounded-xl w-full text-start text-[0.8125rem] ${name === model ? 'text-base-900 dark:text-base-100' : 'text-base-700 hover:text-base-900 dark:text-base-300 dark:hover:text-base-100'}"><div class="flex text-base-1000 dark:text-base-100 line-clamp-1"><img src="${logo ? logo.src : ''}" alt="" class="rounded-md size-5 items-center me-2"><div class="truncate">${name}</div></div></button>`) : html`<div class="block px-2 py-1.5 text-[0.8125rem] text-base-700 dark:text-base-100">No results found</div>`);
      };
      draw();
      input.addEventListener('input', draw);
      T.on(box, 'click', '[data-model]', (b) => { T.closeMenu(); onPick(b.dataset.model); });
    }

    // DestinationDropdown.svelte. The folders and channels are those places.js keeps
    function targetMenu(box, to, changed) {
      const names = { folder: T.store('places:folders').list.map((f) => f.name), channel: Object.entries(T.store('places:channels').list).filter(([, c]) => !c.dm).map(([name]) => name) };
      const item = (on, act, left, right) => html`<button type="button" ${act} class="flex h-[1.6875rem] w-full cursor-pointer items-center justify-between gap-2 rounded-xl bg-transparent px-2 text-[0.8125rem] hover:bg-base-50/40 hover:text-base-900 dark:hover:bg-base-800/40 dark:hover:text-base-100 ${on ? 'text-base-900 dark:text-base-100' : 'text-base-700 dark:text-base-300'}"><div class="flex min-w-0 items-center gap-1.5">${left}</div><div class="flex shrink-0 items-center gap-1 text-base-500">${on ? icon('check', 'size-3.5 shrink-0') : ''}${right}</div></button>`;
      const named = (image, text) => html`${icon(image, 'size-3.5 shrink-0')}<span class="min-w-0 truncate">${text}</span>`;
      const option = (key, label, hidden) => html`<div class="flex h-[1.6875rem] w-full items-center justify-between gap-2 px-2 text-[0.8125rem] text-base-700 dark:text-base-300"${hidden ? T.raw(' hidden') : ''}><span class="min-w-0 truncate">${label}</span>${T.toggle(to[key], label, html`data-flip="${key}"`)}</div>`;
      const main = () => T.fill(box, html`<div class="max-h-72 overflow-y-auto overflow-x-hidden scrollbar-thin">
        ${item(!to.folder && !to.channel, html`data-to=""`, named('auto:chat', 'New chat'), '')}
        ${item(Boolean(to.folder), html`data-tab="folder"`, named('auto:folder', to.folder || 'Folder'), icon('right', 'size-3.5'))}
        ${item(Boolean(to.channel), html`data-tab="channel"`, named('auto:channel', to.channel || 'Channel'), icon('right', 'size-3.5'))}
        <hr class="mx-1 my-0.5 border-base-50/30 dark:border-base-800/30">
        ${to.channel ? option('thread', 'Reply in thread') : ''}${option('fresh', to.channel ? 'Start each run in new thread' : 'Start each run in new chat', to.channel && !to.thread)}
      </div>`);
      const tab = (kind) => {
        T.fill(box, html`<div class="flex max-h-72 flex-col overflow-hidden"><button type="button" data-tab="" class="flex h-[1.6875rem] w-full shrink-0 cursor-pointer items-center gap-2 rounded-xl px-2 text-[0.8125rem] hover:bg-base-50/40 dark:hover:bg-base-800/40">${icon('left', 'size-3.5')}<span>${kind === 'folder' ? 'Folders' : 'Channels'}</span></button>
          <div class="flex shrink-0 items-center gap-1.5 px-2 py-1">${icon('search', 'size-3.5 shrink-0')}<input class="w-full bg-transparent text-[0.8125rem] outline-hidden" placeholder="Search ${kind}s" aria-label="Search ${kind}s" autocomplete="off"></div><div data-names class="overflow-y-auto scrollbar-thin"></div></div>`);
        const input = box.querySelector('input'), draw = () => {
          const some = names[kind].filter((name) => name.toLowerCase().includes(input.value.trim().toLowerCase()));
          T.fill(box.querySelector('[data-names]'), some.length ? some.map((name) => item(to[kind] === name, html`data-to="${kind}" data-name="${name}"`, named('auto:' + kind, name), '')) : html`<div class="px-2 py-1 text-[0.6875rem] text-base-500 dark:text-base-400">${names[kind].length ? 'No results found' : `No ${kind}s`}</div>`);
        };
        draw();
        input.addEventListener('input', draw);
        input.focus();
      };
      main();
      T.on(box, 'click', '[data-tab]', (b) => { if (b.dataset.tab) tab(b.dataset.tab); else main(); });
      T.on(box, 'click', '[data-to]', (b) => { Object.assign(to, { folder: '', channel: '' }); if (b.dataset.to) to[b.dataset.to] = b.dataset.name; T.closeMenu(); changed(); });
      T.on(box, 'click', '[data-flip]', (b) => {
        to[b.dataset.flip] = T.flip(b);
        // A reply in the channel can't continue a thread
        if (b.dataset.flip === 'thread') { if (!to.thread) to.fresh = true; main(); }
        changed();
      });
    }

    function complain(d) {
      const text = !d.name.trim() || !d[d.type].trim() || !d.model ? 'Name, prompt, and model are required' : d.rules.some((r) => r.kind === 'CUSTOM' && !r.text.trim()) ? 'Invalid value: Custom schedule' : '';
      if (text) T.toast(text, 'error');
      return Boolean(text);
    }
    const tidy = (d) => ({ ...d, name: d.name.trim(), prompt: d.prompt.trim() });

    // ── The dialog for a new one. st.form comes back after a rebuild ──

    function openForm(from) {
      st.form = { active: true, ...(from || { name: '', type: 'prompt', prompt: '', code: '', model: '', to: { folder: '', channel: '', fresh: true, thread: true }, expires: '', rules: [newRule()] }) };
      showForm();
    }
    function showForm() {
      const d = st.form;
      if (!d || document.querySelector('.auto-form')) return;
      const m = T.modal(html`<div class="auto-form m-auto max-w-full w-[56rem] mx-2 shadow-3xl min-h-fit scrollbar-hidden bg-base-0 dark:bg-base-900 rounded-3xl border border-base-0 dark:border-base-850"><div class="px-4 pt-3 pb-3.5">
        <div class="flex h-7 items-center gap-1"><input data-field="name" value="${d.name}" required class="w-full min-w-0 text-sm font-normal bg-transparent outline-hidden" aria-label="Name" placeholder="Automation name"><button type="button" data-do="cancel" class="flex size-6 shrink-0 items-center justify-center text-base-400 transition-colors hover:text-base-700 dark:text-base-600 dark:hover:text-base-300" aria-label="Close">${icon('x', 'size-4')}</button></div>
        <div class="py-1">${fields(d, d.active, 'mt-2')}</div>
        <div class="mt-4 flex items-center justify-end gap-2">
          <button type="button" data-do="cancel" class="flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-normal text-base-600 transition hover:bg-base-100 hover:text-base-900 disabled:opacity-60 dark:text-base-400 dark:hover:bg-base-850 dark:hover:text-base-0">Cancel</button>
          <button type="button" data-do="create" class="flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-base-900 px-2.5 text-xs font-normal text-base-0 transition hover:bg-base-1000 disabled:opacity-60 dark:bg-base-100 dark:text-base-900 dark:hover:bg-base-0 disabled:cursor-not-allowed">Create</button>
        </div>
      </div></div>`, '', () => { st.form = null; T.save(); });
      m.setAttribute('aria-label', d.name || 'Automation');
      bindFields(m, d, T.save);
      m.querySelectorAll('textarea').forEach(grow);
      T.on(m, 'click', '[data-do="active"]', (b) => { d.active = T.flip(b); m.querySelector('[data-active]').textContent = d.active ? 'Active' : 'Paused'; T.save(); });
      T.on(m, 'click', '[data-do="cancel"]', T.closeModal);
      const create = () => {
        const name = m.querySelector('[data-field="name"]');
        name.setCustomValidity(d.name.trim() ? '' : 'Please fill out this field.');
        if (!name.reportValidity() || complain(d)) return;
        const a = { ...tidy(d), id: 'automation-' + st.next++, created: Date.now(), updated: Date.now(), runs: [], token: newToken() };
        st.list.unshift(a);
        T.closeModal();
        T.toast('Automation created');
        st.tab = 'overview';
        T.open('automations', { id: a.id });
      };
      T.on(m, 'click', '[data-do="create"]', create);
      T.on(m, 'keydown', '[data-field="name"]', (input, e) => { if (e.key === 'Enter' && !e.isComposing) create(); });
      T.save();
    }

    // ── The page of one ──

    function drawOne(view, tab, a) {
      const d = st.drafts[a.id] || copyOf(a), saved = JSON.stringify(copyOf(a));
      const isDirty = () => JSON.stringify(copyOf(tidy(d))) !== saved;
      const tabButton = (key, label) => html`<button type="button" role="tab" data-tab="${key}" aria-selected="${String(st.tab === key)}" class="min-w-fit px-1 text-sm inline-flex items-center gap-1 ${st.tab === key ? 'text-base-900 dark:text-base-100' : 'text-base-300 dark:text-base-600 hover:text-base-700 dark:hover:text-base-0'} transition select-none">${label}</button>`;
      const root = T.el(html`<div class="h-full overflow-y-auto scrollbar-hidden"><div class="w-full px-2.5 pb-12 md:px-3.5">
        <div class="flex h-7 items-center gap-1">
          <div class="w-full min-w-0 flex items-center"><button type="button" data-do="back" data-tip="Back" class="flex h-6 w-4 shrink-0 ms-px md:-ms-1 items-center justify-center rounded-md text-base-400 transition-colors hover:text-base-700 dark:text-base-600 dark:hover:text-base-300" aria-label="Back">${icon('left', 'size-3')}</button><input data-field="name" value="${d.name}" class="w-full min-w-0 ms-0.5 text-sm font-normal bg-transparent outline-hidden" aria-label="Name" placeholder="Automation name"></div>
          <div class="ms-auto flex shrink-0 items-center gap-1">
            <button type="button" data-do="save" class="me-0.5 flex h-6.5 items-center gap-1.5 rounded-full bg-base-900 px-3 text-xs text-base-0 transition hover:bg-base-1000 disabled:opacity-60 dark:bg-base-100 dark:text-base-900 dark:hover:bg-base-0"${isDirty() ? '' : T.raw(' hidden')}>Save</button>
            <button type="button" data-do="run" data-tip="Run now" class="${ICON_BUTTON}" aria-label="Run now">${icon('auto:run', 'size-3')}</button>
            <button type="button" data-do="link" data-tip="Copy link" class="${ICON_BUTTON}" aria-label="Copy link">${icon('auto:link', 'size-3.5')}</button>
            <button type="button" data-do="share" data-tip="Share" class="${ICON_BUTTON}" aria-label="Share">${icon('share', 'size-3.5')}</button>
            <button type="button" data-do="more" class="${ICON_BUTTON}" aria-label="More">${icon('auto:dots', 'size-3.5')}</button>
          </div>
        </div>
        <div class="flex items-center"><div role="tablist" aria-label="${a.name}" class="flex items-center gap-0.5 md:gap-1 text-sm font-normal pt-0.5 pb-1">${tabButton('overview', 'Overview')}${tabButton('runs', 'Run history')}</div></div>
        ${st.tab === 'overview' ? html`<div class="mx-1 py-1">${fields(d, a.active, '', a)}<div data-runtime></div></div>` : html`<section class="mx-1 pb-1">
          <div class="mb-1 flex h-7 items-center gap-1">${searchBox('runQuery', 'Search runs')}${circle('run-filter', 'Filter', 'filter', Boolean(st.runStatus))}${circle('sort', 'Sort', 'auto:sort')}</div>
          <div data-runs class="-mx-2"></div>
        </section>`}
      </div></div>`);
      view.appendChild(root);

      const runtime = () => {
        const last = a.runs.length && Math.max(...a.runs.map((r) => r.at)), day = (at) => say(at, { month: 'short', day: 'numeric', year: 'numeric' }), text = (value) => html`<span class="min-w-0 flex-1 truncate ${VALUE}">${value}</span>`;
        T.fill(root.querySelector('[data-runtime]'), html`${d.type === 'code' || a.rules.some(isTimed) || last ? html`<div class="mt-6 ${HEAD}">Runtime</div><div class="-mx-2">
          ${a.rules.some(isTimed) ? line('auto:time', 'Next run', html`<span class="min-w-0 flex-1 truncate text-xs ${a.active ? 'text-base-700 dark:text-base-300' : 'text-base-400 dark:text-base-500'}">${a.active ? sayWhen(nextRun(a)) : 'Paused'}</span>`) : ''}
          ${last ? line('auto:time', 'Last run', text(sayWhen(last))) : ''}
        </div>` : ''}<div class="mt-3 text-[0.6875rem] text-base-400 dark:text-base-500">Created ${day(a.created)} · Updated ${day(a.updated)}</div>`);
      };
      const history = () => {
        const words = (r) => r.ok ? (r.chat ? 'Ran' : 'Checked') : `Failed: ${r.error}`, query = st.runQuery.trim().toLowerCase();
        const stamp = (at) => html`<span class="shrink-0 tabular-nums text-base-400 dark:text-base-500">· ${say(at, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>`;
        const runs = a.runs.filter((r) => words(r).toLowerCase().includes(query) && (!st.runStatus || r.ok === (st.runStatus === 'success'))).sort((x, y) => st.oldest ? x.at - y.at : y.at - x.at);
        const rows = runs.map((r) => html`<button type="button" data-run="${r.id}" class="flex h-7 w-full items-center gap-2 rounded-lg px-2 text-start text-xs transition-colors enabled:hover:bg-base-50 dark:enabled:hover:bg-base-850/50"${r.chat || r.output ? '' : T.raw(' disabled')}>
          <span class="flex shrink-0 text-base-400 dark:text-base-500" role="img" aria-label="${r.ok ? 'Succeeded' : 'Failed'}">${icon(r.ok ? 'check' : 'x', 'size-3')}</span><span class="min-w-0 truncate text-base-700 dark:text-base-300">${words(r)}</span>${stamp(r.at)}${r.output ? icon('right', 'ms-auto size-3 shrink-0 text-base-400 dark:text-base-500') : ''}
        </button>${r.output && st.open[r.id] ? html`<pre class="ps-7 pe-2 pt-1 pb-1.5 text-xs text-base-700 dark:text-base-300 whitespace-pre-wrap break-words font-mono max-h-80 overflow-y-auto">${r.output}</pre>` : ''}`);
        if (!query && !st.runStatus) rows[st.oldest ? 'unshift' : 'push'](html`<div class="flex h-7 items-center gap-2 px-2 text-xs">${icon('plus', 'size-3 shrink-0 text-base-400 dark:text-base-500')}<span class="text-base-700 dark:text-base-300">Automation created</span>${stamp(a.created)}</div>`);
        T.fill(root.querySelector('[data-runs]'), rows.length ? rows : html`<div class="flex h-7 items-center px-2 text-xs text-base-500 dark:text-base-400">No results found</div>`);
      };
      const refresh = () => { if (st.tab === 'runs') history(); else runtime(); T.save(); };
      const changed = () => {
        if (isDirty()) st.drafts[a.id] = d; else delete st.drafts[a.id];
        root.querySelector('[data-do="save"]').hidden = !isDirty();
        T.save();
      };

      const actions = {
        back: () => T.redraw(tab, {}),
        save() {
          if (complain(d)) return;
          Object.assign(a, copyOf(tidy(d)), { updated: Date.now(), token: a.token || newToken() });
          delete st.drafts[a.id];
          T.toast('Automation updated');
          T.redraw(tab);
        },
        run: () => { run(a); refresh(); },
        link: () => T.copy('/automations/' + a.id, 'Copied link to clipboard'),
        share: () => T.openAccess('automations', a.id),
        more: (b) => T.menu(b, [{ label: 'Duplicate', icon: 'auto:copy', run: () => openForm({ ...copyOf(a), name: `${a.name} (Copy)` }) }, { label: 'Delete', icon: 'auto:trash', run: () => askDelete(a, actions.back) }]),
        active(b) { a.active = T.flip(b); root.querySelector('[data-active]').textContent = a.active ? 'Active' : 'Paused'; refresh(); },
        'run-filter': (b) => T.menu(b, () => [{ title: 'Status' }].concat([['', 'All'], ['success', 'Succeeded'], ['error', 'Failed']].map(([value, label]) => ({ label, on: st.runStatus === value, run() { st.runStatus = value; b.querySelector('[data-dot]').hidden = !value; refresh(); return true; } })))),
        sort: (b) => T.menu(b, [['Newest first', false], ['Oldest first', true]].map(([label, oldest]) => ({ label, on: st.oldest === oldest, run() { st.oldest = oldest; refresh(); } })), { cls: 'auto-menu' }),
        expand: () => { st.open[a.id] = true; fit(); T.save(); },
        collapse: () => { st.open[a.id] = false; fit(); T.save(); }
      };
      T.on(root, 'click', '[data-do]', (b) => { if (actions[b.dataset.do]) actions[b.dataset.do](b); });
      T.on(root, 'click', '[data-tab]', (b) => { st.tab = b.dataset.tab; T.redraw(tab); });
      T.on(root, 'click', '[data-run]', (b) => {
        const r = a.runs.find((x) => String(x.id) === b.dataset.run);
        if (r.chat) return T.chat(r.chat);
        st.open[r.id] = !st.open[r.id];
        refresh();
      });
      bindSearch(root, refresh);
      bindFields(root, d, changed, a);
      refresh();

      // A prompt of more than five lines starts folded, which needs its real width
      function fit() {
        const box = root.querySelector('[data-prompt]');
        if (!box || !box.offsetWidth) return;
        const text = box.querySelector('textarea');
        box.querySelectorAll('[data-fold]').forEach((e) => e.remove());
        text.hidden = false;
        grow(text);
        if (text.scrollHeight <= 5 * parseFloat(getComputedStyle(text).lineHeight) + 1) return;
        text.hidden = !st.open[a.id];
        box.insertAdjacentHTML('beforeend', (st.open[a.id]
          ? html`<button type="button" data-fold data-do="collapse" class="mt-1 block ${MORE}">Collapse</button>`
          : html`<button type="button" data-fold data-do="expand" aria-label="Instructions" aria-expanded="false" class="mt-1 w-full cursor-text text-start line-clamp-5 whitespace-pre-wrap break-words text-xs font-normal leading-relaxed text-base-700 dark:text-base-300">${text.value}</button><div data-fold class="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-white to-transparent dark:from-base-900"></div><button type="button" data-fold data-do="expand" class="absolute bottom-0 left-1/2 -translate-x-1/2 ${MORE}">Expand</button>`).text);
      }
      new ResizeObserver(fit).observe(root);
    }

    T.page('automations', {
      title: 'Automations',
      icon: 'clock',
      draw(view, params, tab) {
        const a = byId(params.id);
        if (a) drawOne(view, tab, a); else drawList(view, tab);
        if (st.form) setTimeout(showForm);
        return a && a.name;
      }
    });
  },
});
