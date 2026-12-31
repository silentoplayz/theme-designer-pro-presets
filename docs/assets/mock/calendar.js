// Contains code of Open WebUI, Copyright (c) 2023- Open WebUI Inc. [Created by Timothy Jaeryang Baek]. License: docs/LICENSES.txt
/**
 * The calendar, after components/calendar/ of Open WebUI 0.14.3: month, week and
 * day, which calendars show, and the dialogs for an event and for a calendar.
 * Runs of automations are in it too, from T.scheduled (automations.js).
 */
window.TDPMock.add({
  name: 'calendar',
  icons: {
    'cal-link': '<svg aria-hidden="true" viewBox="0 0 24 24" stroke-width="1.5" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M14 11.9976C14 9.5059 11.683 7 8.85714 7C8.52241 7 7.41904 7.00001 7.14286 7.00001C4.30254 7.00001 2 9.23752 2 11.9976C2 14.376 3.70973 16.3664 6 16.8714C6.36756 16.9525 6.75006 16.9952 7.14286 16.9952"/><path d="M10 11.9976C10 14.4893 12.317 16.9952 15.1429 16.9952C15.4776 16.9952 16.581 16.9952 16.8571 16.9952C19.6975 16.9952 22 14.7577 22 11.9976C22 9.6192 20.2903 7.62884 18 7.12383C17.6324 7.04278 17.2499 6.99999 16.8571 6.99999"/></svg>',
  },
  css: `
.cal-views { min-width: 7rem; }
@layer components {
  .cal-dot { width: 0.625rem; height: 0.625rem; border-radius: 50%; flex-shrink: 0; }
}
`,
  run(T) {
    const { html, icon } = T;
    const HOUR = 36e5, HOUR_REM = 3.25, MIN_REM = 1.25;
    const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const COLORS = ['#3b82f6', '#ef4444', '#22c55e', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316'];
    const REMINDERS = [[-1, 'None'], [0, 'At time of event'], [5, '5 minutes before'], [10, '10 minutes before'], [15, '15 minutes before'], [30, '30 minutes before'], [60, '1 hour before'], [120, '2 hours before'], [1440, '1 day before'], [2880, '2 days before'], [10080, '1 week before']];
    const REPEATS = [['', 'No Repeat'], ['daily', 'Daily'], ['weekdays', 'Monday – Friday'], ['weekly', 'Weekly'], ['monthly', 'Monthly'], ['yearly', 'Yearly']];

    const ICON_BUTTON = 'relative flex size-6.5 shrink-0 items-center justify-center rounded-full border border-base-100 bg-base-50/60 text-base-500 transition-colors hover:bg-base-100 hover:text-base-900 aria-expanded:bg-base-100 aria-expanded:text-base-900 dark:border-base-850 dark:bg-base-850/50 dark:text-base-400 dark:hover:bg-base-850 dark:hover:text-base-0 dark:aria-expanded:bg-base-850 dark:aria-expanded:text-base-0';
    const PILL_BUTTON = 'h-6.5 shrink-0 items-center gap-1 rounded-full border border-base-100 bg-base-50/60 px-2.5 text-xs text-base-500 transition-colors hover:bg-base-100 hover:text-base-900 aria-expanded:bg-base-100 aria-expanded:text-base-900 dark:border-base-850 dark:bg-base-850/50 dark:text-base-400 dark:hover:bg-base-850 dark:hover:text-base-0 dark:aria-expanded:bg-base-850 dark:aria-expanded:text-base-0';
    const QUIET_BUTTON = 'flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-normal text-base-600 transition hover:bg-base-100 hover:text-base-900 disabled:opacity-60 dark:text-base-400 dark:hover:bg-base-850 dark:hover:text-base-0';
    const MAIN_BUTTON = 'flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-base-900 px-2.5 text-xs font-normal text-base-0 transition hover:bg-base-1000 disabled:opacity-60 dark:bg-base-100 dark:text-base-900 dark:hover:bg-base-0 disabled:cursor-not-allowed';
    const FIELD = 'w-full text-sm bg-transparent outline-hidden placeholder:text-base-300 dark:placeholder:text-base-700';

    // ── Days and times ──

    const pad = (n) => String(n).padStart(2, '0');
    const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const clock = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
    const midnight = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const plus = (d, days) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + days, d.getHours(), d.getMinutes());
    const sameDay = (a, b) => a.toDateString() === b.toDateString();
    const isToday = (d) => sameDay(d, new Date());
    const say = (d, options) => new Date(d).toLocaleString('en-US', options).replace(/\s/g, ' ');
    const sayTime = (d) => say(d, { hour: 'numeric', minute: '2-digit' });
    const sayDay = (d) => say(d, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    // The weeks of a month, from Sunday, or from Monday with first = 1
    const daysFrom = (start, count) => Array.from({ length: count }, (_, i) => plus(start, i));
    const weekOf = (d, first = 0) => plus(midnight(d), -((d.getDay() - first + 7) % 7));
    const monthOf = (d, first) => weekOf(new Date(d.getFullYear(), d.getMonth(), 1), first);

    // ── What is in it: a year of a team that looks after its themes ──

    // Placed by weekday, so that every month looks like one, whenever somebody comes by: meetings on
    // working days, a day or two between things, and less the further ahead one looks
    function samples() {
      const now = midnight(new Date()), found = [];
      const last = (d) => new Date(d.getFullYear(), d.getMonth() + 1, 0);
      // The office is closed then
      const off = (d) => (d.getMonth() === 11 && [24, 25, 26, 31].includes(d.getDate())) || (!d.getMonth() && d.getDate() === 1);
      // The second Tuesday of a month is nth(month, 2, 2), the last one nth(month, -1, 2)
      const nth = (month, n, weekday) => (n > 0 ? plus(month, (weekday - month.getDay() + 7) % 7 + (n - 1) * 7) : plus(last(month), -((last(month).getDay() - weekday + 7) % 7)));
      function put(calendar, title, day, from, to, more = {}) {
        const { known = 60, ...rest } = more, at = (hours) => plus(day, 0).setMinutes(hours * 60);
        // Nobody has planned that far ahead yet
        if (day > plus(now, known)) return;
        found.push({ id: 'sample-' + (found.length + 1), calendar, title, start: at(from), end: at(to), allDay: false, place: '', text: '', alert: 10, repeat: '', ...rest });
      }
      const allDay = (calendar, title, day, days, more) => put(calendar, title, day, 0, days * 24 - 1 / 60, { allDay: true, alert: -1, known: 200, ...more });

      const LIVE = { 0: 'Back to our own colors', 2: 'Spring theme goes live', 5: 'Summer theme goes live', 8: 'Autumn theme goes live', 11: 'Winter theme goes live' };
      const CALLS = ['Which fonts the gallery loads.', 'How far the script for the sign-in page is.', 'What the old laptop says to the new gradient.'];
      const LUNCHES = [[2, 5, 'Café on the corner'], [4, 3, 'The noodle place'], [3, 3, 'Canteen']];
      // One of these a month
      const TEAM = [
        ['Light mode review', 3, 2, 14, 15, { text: 'Dates and hints first, they are the palest.' }],
        ['Palette workshop', 4, 4, 9, 12, { place: 'Studio', text: 'Bring a photo whose colors you like.' }],
        ['Canvas FX demo', 2, 4, 16, 16.5, { text: 'Jonas shows what runs on the old laptop.' }],
        ['Themes for new colleagues', 1, 4, 10, 10.5, { text: 'How to get a theme of your own.' }],
        ['Backup check', 2, 2, 9, 9.5, { text: 'Is the export complete, and is there a copy of the folder?' }],
        ['Fonts for the headings', 1, 3, 13, 14],
        ['Old laptop test', 4, 5, 10, 11, { text: 'On battery, with a long chat open.' }],
      ];
      const OWN = [
        ['Haircut', 2, 6, 10, 10.75], ['Dentist', 3, 2, 16, 17, { alert: 60 }], ['Hike with Mia', 3, 0, 9, 14],
        ['Bike to the repair shop', 1, 5, 8, 8.5], ['Dinner with Priya and Jonas', 3, 5, 19, 21], ['Concert', 3, 5, 20, 22.5, { alert: 120 }],
      ];

      for (let m = -13; m < 5; m++) {
        const month = new Date(now.getFullYear(), now.getMonth() + m, 1), n = month.getFullYear() * 12 + month.getMonth();
        const work = (title, week, weekday, from, to, more) => { let day = nth(month, week, weekday); while (off(day)) day = plus(day, -7); put('team', title, day, from, to, more); };
        const first = nth(month, 1, 1);
        const live = off(first) ? plus(first, 1) : first;
        put('team', 'Export All Backups', live, 8.5, 9, { text: 'Before the theme of the month goes live.', known: 120 });
        put('team', LIVE[month.getMonth()] || 'Theme of the month goes live', live, 9, 9.5, { text: 'Save the one before it to the gallery first.', known: 120 });
        work('Readability check', 2, 3, 15.5, 16.5, { text: `${m > -3 ? 'With Priya and Amara' : m > -11 ? 'With Priya' : 'With Mia'}: what can't be read in the new theme?`, known: 45 });
        work('Call with Jonas', 3, 4, 11, 11.5, { text: CALLS[n % 3], known: 30 });
        if (m === 1) work('Dry run of the move to the new server', 2, 6, 10, 13, { text: 'With Leah, on the test instance. It is our first restore as well.' });
        work('Gallery update', -1, 2, 14, 16, { known: 90 });
        const [title, ...when] = TEAM[n % 7], [week, weekday, place] = LUNCHES[n % 3], [what, k, on, ...rest] = OWN[n % 6];
        work(title, ...when);
        const lunch = nth(month, week, weekday);
        if (!off(lunch)) put('personal', 'Lunch with Mia', lunch, 12, 13, { place, known: 20 });
        put('personal', what, nth(month, k, on), ...rest);
        if (month.getMonth() === 7) allDay('personal', 'Vacation', nth(month, 2, 1), 5);
        if (month.getMonth() === 11) allDay('team', 'Office closed', new Date(month.getFullYear(), 11, 24), 2);
        if (!month.getMonth()) allDay('holidays', 'New Year\'s Day', month, 1);
        [[3, 22, 'Earth Day'], [4, 1, 'Labour Day'], [9, 31, 'Halloween'], [11, 25, 'Christmas Day']].forEach(([at, day, title]) => { if (month.getMonth() === at) allDay('holidays', title, plus(month, day - 1), 1); });
      }
      // Every other Monday
      for (let day = weekOf(plus(now, -390), 1); day < plus(now, 90); day = plus(day, 7)) {
        if (Math.round(Date.UTC(day.getFullYear(), day.getMonth(), day.getDate()) / 6048e5) % 2 === 0 && !off(day)) put('team', 'Design review', day, 10, 11, { place: 'Studio', known: 90 });
      }
      // Something for the days ahead, where there is nothing yet
      let free = plus(now, 1);
      while (free.getDay() % 6 === 0 || off(free) || found.some((e) => sameDay(new Date(e.start), free))) free = plus(free, 1);
      put('personal', 'Pick a font for the headings', free, 13, 13.5);
      return found;
    }
    const st = T.store('calendar', {
      view: 'month', date: Date.now(), hidden: [], scroll: null, form: null, next: 1,
      // A third one comes from a link, as a server would fetch it every hour
      calendars: [{ id: 'personal', name: 'Personal', color: '#3b82f6' }, { id: 'team', name: 'Team', color: '#22c55e', access: { open: false, write: false, people: { 'team:design': 'write', 'team:support': 'read' } } }, { id: 'holidays', name: 'Public holidays', color: '#f59e0b', source: { type: 'ical', url: 'https://calendar.example.com/public-holidays.ics' } }, { id: 'tasks', name: 'Scheduled Tasks', color: '#8b5cf6', system: true }],
      events: samples()
    });
    const calendarOf = (id) => st.calendars.find((c) => c.id === id) || st.calendars[0];
    T.sharing.calendars = { find: calendarOf, back: (form) => openForm(form) };
    const own = () => st.calendars.filter((c) => !c.system);
    // What comes from a link can only be read
    const isRead = (c) => !!c && !!c.source && c.source.type !== 'caldav', writable = () => own().filter((c) => !isRead(c));

    // Every event that shows from one day to another, repeated ones on each of their days
    function eventsIn(from, to) {
      const found = [];
      st.events.forEach((event) => {
        const start = new Date(event.start), length = event.end - event.start;
        const add = (at) => { if (at < +to && Math.max(at, at + length - 1) >= +from) found.push({ ...event, start: at, end: at + length }); };
        if (!event.repeat) return add(event.start);
        const fits = { daily: () => true, weekdays: (d) => d.getDay() % 6 > 0, weekly: (d) => d.getDay() === start.getDay(), monthly: (d) => d.getDate() === start.getDate(), yearly: (d) => d.getDate() === start.getDate() && d.getMonth() === start.getMonth() }[event.repeat];
        for (let d = new Date(Math.max(event.start, plus(from, -1 - Math.ceil(length / 864e5)))); d < to; d = plus(d, 1)) {
          d.setHours(start.getHours(), start.getMinutes(), 0, 0);
          if (fits(d)) add(d.getTime());
        }
      });
      found.sort((a, b) => a.start - b.start);
      const runs = T.scheduled ? T.scheduled(+from, +to) : [];
      return found.concat(runs.map((run) => ({ id: 'run', calendar: 'tasks', title: run.title, start: run.start, end: run.start, run }))).filter((e) => !st.hidden.includes(e.calendar));
    }
    const onDay = (events, day) => events.filter((e) => e.start < +plus(day, 1) && Math.max(e.start, e.end - 1) >= +day);

    // ── The page ──

    let root, shown = [], dragged = null, grabbed = 0, over = null;
    // CalendarView.svelte: neither what repeats nor the run of an automation can be dragged
    const canMove = (e) => !e.repeat && !e.run;
    const today = () => new Date(st.date);
    const headerText = () => { const d = today(); return st.view === 'day' ? `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}` : `${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };

    const nav = () => html`
        <div class="flex min-w-0 flex-1 items-center gap-0.5">
          <button type="button" data-do="mini" class="flex min-w-0 items-center gap-1 rounded-lg px-1 py-0.5 text-sm transition hover:bg-base-50 dark:hover:bg-base-850"><span data-header class="truncate"></span>${icon('down', 'size-3 shrink-0 text-base-400')}</button>
          <button type="button" data-do="step" data-by="-1" class="shrink-0 p-1 rounded-lg hover:bg-base-50 dark:hover:bg-base-850 transition" aria-label="Previous">${icon('left', 'size-3.5 text-base-400')}</button>
          <button type="button" data-do="step" data-by="1" class="shrink-0 p-1 rounded-lg hover:bg-base-50 dark:hover:bg-base-850 transition" aria-label="Next">${icon('right', 'size-3.5 text-base-400')}</button>
        </div>
        <div class="flex shrink-0 items-center gap-1">
          <button type="button" data-do="today" class="hidden sm:flex ${PILL_BUTTON}">Today</button>
          <button type="button" data-do="view" class="focus-ring flex ${PILL_BUTTON}"><span data-view class="truncate"></span>${icon('down', 'size-3 shrink-0')}</button>
          <button type="button" data-do="calendars" class="${ICON_BUTTON}" aria-label="Calendars" title="Calendars">${icon('filter', 'size-3.75')}<span data-dot class="absolute -end-0.5 -top-0.5 size-1.5 rounded-full bg-base-800 dark:bg-base-100"></span></button>
          <button type="button" data-do="create" class="${ICON_BUTTON}" aria-label="Create" title="Create">${icon('plus', 'size-3.5')}</button>
        </div>`;
    const word = (view) => view[0].toUpperCase() + view.slice(1);

    function chip(e, i) {
      const calendar = calendarOf(e.calendar);
      return html`<button type="button" data-event="${i}" draggable="${String(canMove(e))}" data-tip="${e.title}${e.place ? ' · ' + e.place : ''}" class="pointer-events-auto w-full text-start text-xs flex items-start gap-1.5 py-[0.0625rem] px-0.5 rounded-md ${e.run ? 'opacity-60' : ''} hover:bg-base-50 dark:hover:bg-base-800/50 transition truncate">
        <span class="shrink-0 size-[0.4375rem] rounded-full mt-[0.3125rem]" style="background-color: ${calendar.color};"></span>
        <span class="truncate">${e.allDay ? '' : html`<span class="text-base-500 dark:text-base-400">${sayTime(e.start).replace(' ', '')}</span> `}${e.title}</span>
        <span class="sr-only">, ${calendar.name}</span>
      </button>`;
    }

    const CELL = 'hover:bg-base-50/80 dark:hover:bg-base-850/30', TARGET = 'bg-base-100/60 dark:bg-base-800/40';
    function monthView() {
      const first = monthOf(today()), days = daysFrom(first, 42);
      shown = eventsIn(first, plus(first, 42));
      return html`<div class="flex-1 flex flex-col min-h-0 px-3 pb-3">
        <div class="grid grid-cols-7">${DAYS.map((d) => html`<div class="px-2 py-1.5 text-xs text-base-400 dark:text-base-500 text-start truncate">${d}</div>`)}</div>
        <div class="flex-1 grid grid-cols-7 auto-rows-fr min-h-0 rounded-2xl overflow-hidden border border-base-100/30 dark:border-base-850/30">${days.map((day, i) => {
          const events = onDay(shown, day);
          return html`<div role="presentation" data-to="${+day}" class="relative p-1 min-h-0 text-start overflow-hidden transition cursor-pointer flex flex-col ${day.getMonth() === today().getMonth() ? '' : 'opacity-40'} ${CELL} ${i % 7 ? 'border-s border-base-100/20 dark:border-base-850/20' : ''} ${i > 6 ? 'border-t border-base-100/20 dark:border-base-850/20' : ''}">
            <button type="button" class="absolute inset-0" data-do="day" data-slot="${+day}" aria-label="${sayDay(day)}"></button>
            <div class="relative pointer-events-none flex justify-start px-0.5 mb-0.5"><span class="text-xs w-6 h-6 flex items-center justify-center rounded-full ${isToday(day) ? 'bg-blue-500 text-white' : 'text-base-500 dark:text-base-400'}">${day.getDate()}</span></div>
            <div class="relative pointer-events-none flex flex-col gap-0 flex-1 overflow-hidden">
              ${events.slice(0, 3).map((e) => chip(e, shown.indexOf(e)))}
              ${events.length > 3 ? html`<button type="button" data-do="day" data-slot="${+day}" data-first="${Math.max(+day, events[3].start)}" class="pointer-events-auto text-[0.625rem] text-base-400 dark:text-base-500 px-1 mt-auto hover:text-base-700 dark:hover:text-base-200 text-start w-full truncate z-10">and ${events.length - 3} more</button>` : ''}
            </div>
          </div>`;
        })}</div>
      </div>`;
    }

    // Events of a day at their hours, those that overlap side by side
    function layout(day, events) {
      const from = +day, to = +plus(day, 1), shortest = MIN_REM / HOUR_REM * HOUR;
      const placed = events.filter((e) => !e.allDay).map((e) => {
        const start = Math.max(e.start, from);
        return { e, start, end: Math.min(Math.max(e.end, start + shortest), to) };
      }).sort((a, b) => a.start - b.start || b.end - a.end);
      let group = [], ends = [], last = -Infinity;
      const close = () => { group.forEach((p) => { p.cols = ends.length; }); group = []; ends = []; };
      placed.forEach((p) => {
        if (p.start >= last) close();
        p.col = ends.findIndex((end) => end <= p.start);
        if (p.col < 0) p.col = ends.length;
        ends[p.col] = p.end;
        group.push(p);
        last = Math.max(last, p.end);
      });
      close();
      return placed.map((p) => ({ ...p, top: (p.start - from) / HOUR * HOUR_REM, height: (p.end - p.start) / HOUR * HOUR_REM }));
    }

    function block({ e, col, cols, top, height }) {
      const { color, name } = calendarOf(e.calendar), oneLine = height < 2 * MIN_REM;
      const tint = `color-mix(in srgb, ${color} 20%, transparent)`;
      return html`<button type="button" data-event="${shown.indexOf(e)}" draggable="${String(canMove(e))}" class="absolute flex overflow-hidden rounded-md ps-3 pe-1.5 text-start ${oneLine ? 'items-center gap-1.5' : 'flex-col justify-start gap-0.5 py-1'} text-[0.6875rem] leading-tight text-base-800 dark:text-base-100 bg-base-0 dark:bg-base-900 hover:brightness-95 dark:hover:brightness-125 transition" style="top: ${top}rem; height: ${height}rem; inset-inline-start: calc(${col / cols * 100}% + 2px); width: calc(${100 / cols}% - 4px); background-image: linear-gradient(${tint}, ${tint});">
        <span class="absolute start-1 top-1 bottom-1 w-[3px] rounded-full" style="background-color: ${color};"></span>
        <div class="${oneLine ? 'truncate' : 'line-clamp-3 break-words'} font-medium">${e.title}</div>
        <div class="shrink-0 truncate text-[0.625rem] text-base-500 dark:text-base-400">${sayTime(e.start)}${!oneLine && e.end > e.start ? ` · ${Math.round((e.end - e.start) / 6e4)}m` : ''}</div>
        <span class="sr-only">, ${name}</span>
      </button>`;
    }

    function timeView() {
      const days = st.view === 'week' ? daysFrom(weekOf(today()), 7) : [midnight(today())];
      const columns = `grid-template-columns: 4rem repeat(${days.length}, minmax(0, 1fr));`, hours = Array.from({ length: 24 }, (_, h) => h);
      const zone = new Intl.DateTimeFormat('en-US', { timeZoneName: 'shortOffset' }).formatToParts(new Date()).find((p) => p.type === 'timeZoneName');
      shown = eventsIn(days[0], plus(days[days.length - 1], 1));
      const byDay = days.map((day) => Object.assign(onDay(shown, day), { day: +day })), now = days.some(isToday);
      return html`<div class="flex-1 flex flex-col min-h-0 px-3 pb-3"><div class="flex-1 min-h-0 overflow-x-auto overflow-y-hidden rounded-2xl border border-base-100/30 dark:border-base-850/30"><div class="flex h-full flex-col ${st.view === 'week' ? 'min-w-[43.75rem]' : ''}">
        <div class="shrink-0 border-b border-base-100/30 dark:border-base-850/30">
          <div class="grid" style="${columns}">
            <div class="self-center pe-2 text-end text-[0.625rem] text-base-400 dark:text-base-500 truncate">${zone && zone.value}</div>
            ${days.map((day) => html`<button type="button" data-do="day" data-slot="${+day}" class="flex items-center justify-center gap-1.5 py-2 text-xs border-s border-base-100/20 dark:border-base-850/20 hover:bg-base-50/50 dark:hover:bg-base-850/20 transition" aria-label="${sayDay(day)}"><span class="font-medium text-base-800 dark:text-base-100">${DAYS[day.getDay()]}</span><span class="${isToday(day) ? 'font-medium text-base-800 dark:text-base-100' : 'text-base-400 dark:text-base-500'}">${day.getDate()}</span></button>`)}
          </div>
          ${shown.some((e) => e.allDay) ? html`<div class="grid" style="${columns}"><div></div>${byDay.map((events) => html`<div role="presentation" data-to="${events.day}" class="min-w-0 px-0.5 pb-1 border-s border-base-100/20 dark:border-base-850/20">${events.filter((e) => e.allDay).map((e) => chip(e, shown.indexOf(e)))}</div>`)}</div>` : ''}
        </div>
        <div data-hours class="min-h-0 flex-1 overflow-y-auto"><div class="grid" style="${columns} height: ${24 * HOUR_REM}rem;">
          <div class="relative select-none">
            ${hours.slice(1).map((h) => html`<div data-hour="${h}" class="absolute end-2 -translate-y-1/2 text-[0.625rem] text-base-400 dark:text-base-500" style="top: ${h * HOUR_REM}rem;">${sayTime(new Date(2000, 0, 1, h))}</div>`)}
            ${now ? html`<div data-now class="absolute end-2 -translate-y-1/2 text-[0.625rem] font-medium text-blue-500"></div>` : ''}
          </div>
          ${days.map((day, i) => html`<div role="presentation" data-to="${+day}" data-times class="relative border-s border-base-100/20 dark:border-base-850/20">
            ${hours.map((h) => html`<button type="button" data-do="hour" data-slot="${new Date(day).setHours(h)}" class="absolute inset-x-0 transition hover:bg-base-50/50 dark:hover:bg-base-850/20 ${h ? 'border-t border-base-100/15 dark:border-base-850/15' : ''}" style="top: ${h * HOUR_REM}rem; height: ${HOUR_REM}rem;" aria-label="${say(new Date(day).setHours(h), { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric' })}"></button>`)}
            ${layout(day, byDay[i]).map(block)}
            ${now ? html`<div data-now class="absolute inset-x-0 z-10 h-px pointer-events-none ${isToday(day) ? 'bg-blue-500' : 'bg-blue-500/30'}"></div>` : ''}
          </div>`)}
        </div></div>
      </div></div></div>`;
    }

    // The now line, and no hour where the time stands
    function placeNow() {
      const now = new Date(), minute = now.getHours() * 60 + now.getMinutes(), marks = root.querySelectorAll('[data-now]');
      if (!marks.length) return;
      marks.forEach((mark) => { mark.style.top = `${minute / 60 * HOUR_REM}rem`; });
      marks[0].textContent = sayTime(now);
      root.querySelectorAll('[data-hour]').forEach((label) => { label.hidden = Math.abs(label.dataset.hour - minute / 60) * HOUR_REM < MIN_REM; });
    }
    (function tick() {
      if (root && root.isConnected) placeNow();
      setTimeout(tick, 6e4 - Date.now() % 6e4);
    })();
    function scroll() {
      const box = root.querySelector('[data-hours]');
      if (box) box.scrollTop = st.scroll === null ? Math.max(0, new Date().getHours() - 1) * HOUR_REM * parseFloat(getComputedStyle(document.documentElement).fontSize) : st.scroll;
    }
    function draw() {
      root.querySelector('[data-header]').textContent = headerText();
      root.querySelector('[data-view]').textContent = word(st.view);
      root.querySelector('[data-dot]').hidden = !st.hidden.length;
      ['text-base-800', 'dark:text-base-100'].forEach((c) => root.querySelector('[data-do="calendars"]').classList.toggle(c, !!st.hidden.length));
      T.fill(root.lastElementChild, st.view === 'month' ? monthView() : timeView());
      placeNow();
      scroll();
    }
    function show(change) {
      Object.assign(st, change);
      if (st.view === 'month') st.scroll = null;
      draw();
      T.save();
    }
    // The focus goes to where an event was, or to the day whose events are asked for
    function focusSlot(at) {
      const slot = root.querySelector(`[data-slot="${new Date(at).setHours(st.view === 'month' ? 0 : new Date(at).getHours(), 0, 0, 0)}"]`);
      if (slot) slot.focus();
    }

    // ── Dragging an event to another day, and where there are hours to another time ──

    // As far below the pointer as it was grabbed, in steps of a quarter of an hour
    function minuteAt(column, e) {
      const box = column.getBoundingClientRect(), minute = (e.clientY - grabbed - box.top) / box.height * 1440;
      return Math.min(1425, Math.max(0, Math.round(minute / 15) * 15));
    }
    function light(cell, minute) {
      if (over && over !== cell) {
        over.querySelectorAll('[data-landing]').forEach((mark) => mark.remove());
        TARGET.split(' ').forEach((c) => over.classList.remove(c));
        if (over.dataset.month) { CELL.split(' ').forEach((c) => over.classList.add(c)); delete over.dataset.month; }
      }
      over = cell;
      if (!cell) return;
      if (!('times' in cell.dataset)) {
        if (st.view === 'month') { cell.dataset.month = '1'; CELL.split(' ').forEach((c) => cell.classList.remove(c)); }
        TARGET.split(' ').forEach((c) => cell.classList.add(c));
      } else if (!dragged.allDay) {
        const mark = cell.querySelector('[data-landing]') || cell.appendChild(T.el(html`<div data-landing class="absolute inset-x-0.5 rounded-md bg-base-100/60 dark:bg-base-800/40 pointer-events-none"></div>`));
        mark.style.top = `${minute / 60 * HOUR_REM}rem`;
        mark.style.height = `${Math.max(MIN_REM, (dragged.end - dragged.start) / HOUR * HOUR_REM)}rem`;
      }
    }
    function dragging() {
      const cellAt = (e) => (dragged && e.target.closest ? e.target.closest('[data-to]') : null);
      T.on(root, 'dragstart', '[data-event]', (b, e) => {
        dragged = shown[b.dataset.event];
        if (!canMove(dragged)) { dragged = null; e.preventDefault(); return; }
        grabbed = dragged.allDay ? 0 : e.clientY - b.getBoundingClientRect().top;
        e.dataTransfer.setData('text/plain', dragged.id);
        e.dataTransfer.effectAllowed = 'move';
        if (b.closest('[data-times]')) b.classList.add('opacity-50');
      });
      root.addEventListener('dragover', (e) => {
        const cell = cellAt(e);
        light(cell, cell && minuteAt(cell, e));
        if (cell) e.preventDefault();
      });
      root.addEventListener('drop', (e) => {
        const cell = cellAt(e), event = cell && st.events.find((x) => x.id === dragged.id);
        if (!event) return;
        e.preventDefault();
        const day = new Date(Number(cell.dataset.to)), start = new Date(event.start), minute = minuteAt(cell, e);
        start.setFullYear(day.getFullYear(), day.getMonth(), day.getDate());
        if ('times' in cell.dataset && !event.allDay) start.setHours(0, minute, 0, 0);
        light(null);
        dragged = null;
        if (+start === event.start) return draw();
        event.end += start - event.start;
        event.start = +start;
        show();
      });
      root.addEventListener('dragend', (e) => { light(null); dragged = null; if (e.target.classList) e.target.classList.remove('opacity-50'); });
    }

    // ── An .ics file: its events, those that repeat too as far as a calendar in here can ──

    function readIcs(text) {
      const lines = text.replace(/\r?\n[ \t]/g, '').split(/\r?\n/), found = [];
      const plain = (s) => (s || '').replace(/\\n/gi, '\n').replace(/\\([,;\\])/g, '$1').trim();
      const date = (s) => {
        const [, y, mo, d, h, mi, z] = /^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)\d\d(Z?))?/.exec(s || '') || [];
        return !y ? NaN : z ? Date.UTC(y, mo - 1, d, h, mi) : +new Date(y, mo - 1, d, h || 0, mi || 0);
      };
      let one = null, inside = 0;
      lines.forEach((line) => {
        if (/^BEGIN:/i.test(line)) { if (/VEVENT/i.test(line)) { one = {}; inside = 0; } else inside++; return; }
        if (/^END:/i.test(line)) { if (/VEVENT/i.test(line) && one) { found.push(one); one = null; } else inside--; return; }
        const at = line.indexOf(':'), name = line.slice(0, at).split(';')[0].toUpperCase();
        // An alarm within an event has fields of the same names
        if (one && !inside && at > 0) one[name] = line.slice(at + 1);
      });
      return found.map((e) => {
        const start = date(e.DTSTART), allDay = !/T/.test(e.DTSTART || ''), end = date(e.DTEND), rule = /FREQ=(\w+)/i.exec(e.RRULE || '');
        const repeat = !rule ? '' : /BYDAY=MO,TU,WE,TH,FR(;|$)/i.test(e.RRULE) ? 'weekdays' : rule[1].toLowerCase();
        return { title: plain(e.SUMMARY) || 'Untitled', place: plain(e.LOCATION), text: plain(e.DESCRIPTION), alert: -1, repeat: ['daily', 'weekdays', 'weekly', 'monthly', 'yearly'].includes(repeat) ? repeat : '', allDay, start, end: allDay ? (end > start ? end : +plus(new Date(start), 1)) - 6e4 : Math.max(start, end || start) };
      }).filter((e) => e.start);
    }
    function importIcs(calendar) {
      const input = Object.assign(document.createElement('input'), { type: 'file', accept: '.ics,text/calendar' });
      input.addEventListener('change', () => input.files[0] && input.files[0].text().then((text) => {
        const events = readIcs(text);
        if (!events.length) return T.toast('No events found in this file', 'error');
        events.forEach((e) => st.events.push({ id: 'event-' + st.next++, calendar, ...e }));
        T.toast(`Imported ${events.length} ${events.length === 1 ? 'event' : 'events'}`);
        show();
      }));
      input.click();
    }

    // ── Menus ──

    function miniMonth(box) {
      let month = today();
      const arrow = (by, name, label) => html`<button type="button" data-by="${by}" class="p-0.5 rounded hover:bg-base-100 dark:hover:bg-base-800 transition" aria-label="${label}">${icon(name, 'size-3')}</button>`;
      const draw = () => T.fill(box, html`<div>
        <div class="flex items-center justify-between px-1 mb-1.5 mt-1.5"><div class="text-[0.6875rem] font-normal">${MONTHS[month.getMonth()]} ${month.getFullYear()}</div><div class="flex items-center gap-0.5">${arrow(-1, 'left', 'Previous month')}${arrow(1, 'right', 'Next month')}</div></div>
        <div class="grid grid-cols-7 text-center text-[0.5625rem] text-base-400 dark:text-base-500 mb-0.5">${DAYS.map((d) => html`<div class="py-0.5">${d[0]}</div>`)}</div>
        <div class="grid grid-cols-7 text-center text-[0.625rem]">${daysFrom(monthOf(month), 42).map((d) => html`<button type="button" data-day="${+d}" class="w-6 h-6 flex items-center justify-center rounded-full transition ${d.getMonth() === month.getMonth() ? '' : 'text-base-300 dark:text-base-600'} ${isToday(d) ? 'bg-blue-500 text-white' : sameDay(d, today()) ? 'bg-base-100 dark:bg-base-800' : 'hover:bg-base-50 dark:hover:bg-base-850'}">${d.getDate()}</button>`)}</div>
      </div>`);
      draw();
      T.on(box, 'click', '[data-by]', (b) => { month = new Date(month.getFullYear(), month.getMonth() + Number(b.dataset.by), 1); draw(); });
      T.on(box, 'click', '[data-day]', (b) => { T.closeMenu(); show({ date: Number(b.dataset.day), view: 'day' }); });
    }

    function calendarsMenu() {
      const dot = (c) => html`<span class="cal-dot" style="background-color: ${c.color};"></span>`;
      return [{ title: 'Calendars' }].concat(
        st.calendars.map((c) => ({
          label: c.name, icon: dot(c), on: !st.hidden.includes(c.id), ...(c.source && { value: T.icon('cal-link', 'size-3') }),
          run() {
            st.hidden = st.hidden.includes(c.id) ? st.hidden.filter((id) => id !== c.id) : st.hidden.concat(c.id);
            show();
            return true;
          }
        })),
        '-',
        { label: 'Edit', sub: own().map((c) => ({ label: c.name, icon: dot(c), run: () => openForm({ kind: 'calendar', id: c.id, name: c.name, color: c.color }) })) },
        { label: 'New calendar', icon: 'plus', run: () => openForm({ kind: 'calendar', id: null, name: '', color: COLORS[0] }) },
        ...(T.has('Calendar Subscriptions') ? [{ label: 'Subscribe to calendar…', icon: 'cal-link', run: () => openForm({ kind: 'calendar', id: null, link: true, url: '', name: '', color: COLORS[4] || COLORS[0] }) }] : []),
        ...(T.has('CalDAV Calendars') ? [{ label: 'Add CalDAV account…', icon: 'cal-link', run: () => openForm({ kind: 'caldav' }) }] : [])
      );
    }

    // common/DatePicker.svelte: a month whose days can be picked, in a box of your own
    T.days = (box, value, onPick, { min = '' } = {}) => {
      let focus = value || iso(new Date());
      const toDate = (day) => new Date(day + 'T00:00');
      const draw = () => {
        const month = toDate(focus), first = monthOf(month, 1), last = new Date(month.getFullYear(), month.getMonth() + 1, 0);
        const weeks = Math.ceil((Math.round((last - first) / 864e5) + 1) / 7);
        const arrow = (by, name, label) => html`<button type="button" data-by="${by}" class="flex size-6 items-center justify-center rounded-md text-base-400 transition-colors hover:text-base-700 dark:text-base-500 dark:hover:text-base-200" aria-label="${label}">${icon(name, 'size-3')}</button>`;
        T.fill(box, html`<div class="px-1.5 pb-1.5">
          <div class="flex h-7 items-center justify-between ps-1"><span class="text-xs text-base-700 dark:text-base-200">${MONTHS[month.getMonth()]} ${month.getFullYear()}</span><div class="flex items-center">${arrow(-1, 'left', 'Previous month')}${arrow(1, 'right', 'Next month')}</div></div>
          <div class="text-center text-xs" role="grid" aria-label="${MONTHS[month.getMonth()]} ${month.getFullYear()}">
            <div class="grid grid-cols-7 text-[0.6875rem] text-base-400 dark:text-base-500" role="row">${daysFrom(first, 7).map((d) => html`<div class="flex h-7 items-center justify-center" role="columnheader">${DAYS[d.getDay()].slice(0, 2)}</div>`)}</div>
            <div class="flex flex-col gap-y-0.5" role="rowgroup">${daysFrom(first, weeks).map((_, w) => html`<div class="grid grid-cols-7" role="row">${daysFrom(plus(first, w * 7), 7).map((d) => {
              const day = iso(d), look = day === value ? 'bg-base-100 text-base-900 dark:bg-base-800 dark:text-base-0' : day < min ? 'cursor-default text-base-300 dark:text-base-600' : isToday(d) ? 'bg-base-50 text-base-900 dark:bg-base-800/50 dark:text-base-0' : d.getMonth() === month.getMonth() ? 'text-base-700 hover:bg-base-50/60 dark:text-base-200 dark:hover:bg-base-800/60' : 'text-base-300 hover:bg-base-50/60 dark:text-base-600 dark:hover:bg-base-800/60';
              return html`<button type="button" role="gridcell" data-day="${day}" tabindex="${day === focus ? 0 : -1}" aria-label="${say(d, { month: 'long', day: 'numeric', year: 'numeric' })}" aria-selected="${String(day === value)}" class="mx-auto flex size-7 items-center justify-center rounded-lg tabular-nums transition-colors ${look}"${day < min ? T.raw(' disabled') : ''}>${d.getDate()}</button>`;
            })}</div>`)}</div>
          </div>
        </div>`);
      };
      const go = (day) => { focus = day < min ? min : day; draw(); };
      draw();
      T.on(box, 'click', '[data-by]', (b) => { const d = toDate(focus); go(iso(new Date(d.getFullYear(), d.getMonth() + Number(b.dataset.by), 1))); });
      T.on(box, 'click', '[data-day]', (b) => onPick(b.dataset.day));
      T.on(box, 'keydown', '[data-day]', (b, e) => {
        const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
        if (!by) return;
        e.preventDefault();
        go(iso(plus(toDate(b.dataset.day), by)));
        box.querySelector('[tabindex="0"]').focus();
      });
    };
    // T.pickDate(button, '2026-12-27', (day) => ..., { min })
    T.pickDate = (button, value, onPick, limits) => T.popup(button, (box) => {
      T.days(box, value, (day) => { T.closeMenu(); if (day !== value) onPick(day); }, limits);
      if (document.hasFocus()) box.querySelector('[tabindex="0"]').focus();
    }, { align: 'start', cls: 'w-[calc(7*1.75rem_+_1rem_+_2px)] p-0.5' });
    T.sayDate = (day) => say(new Date(day + 'T00:00'), { month: 'short', day: 'numeric', year: 'numeric' });

    // ── Dialogs. st.form is what is typed in, so that one comes back after a rebuild ──

    const labelled = (id, label, field) => html`<div><div id="event-${id}-label" class="mb-1 text-xs text-base-500">${label}</div>${field}</div>`;
    const select = (id, name, options, value) => html`<select aria-labelledby="event-${id}-label" data-field="${name}" class="w-full text-sm bg-transparent outline-hidden cursor-pointer">${options.map(([v, label]) => html`<option value="${v}"${String(v) === String(value) ? T.raw(' selected') : ''}>${label}</option>`)}</select>`;

    const when = (f) => html`
      <button type="button" data-do="date" class="bg-transparent outline-hidden cursor-pointer text-start tabular-nums" aria-label="Start date: ${T.sayDate(f.day)}">${T.sayDate(f.day)}</button>
      ${f.allDay ? '' : html`<input type="time" data-field="from" value="${f.from}" class="bg-transparent outline-hidden dark:scheme-dark" aria-label="Start time"><span class="text-base-300 dark:text-base-600">–</span><input type="time" data-field="to" value="${f.to}" class="bg-transparent outline-hidden dark:scheme-dark" aria-label="End time">`}
      <label class="flex items-center gap-1.5 cursor-pointer text-xs text-base-400 ms-auto"><input type="checkbox" data-field="allDay" class="accent-blue-500"${f.allDay ? T.raw(' checked') : ''}>All day</label>`;

    const eventForm = (f) => html`<div class="m-auto max-w-full w-[42rem] mx-2 shadow-3xl min-h-fit scrollbar-hidden bg-base-0 dark:bg-base-900 rounded-3xl border border-base-0 dark:border-base-850">
      <div class="dark:text-base-100 px-4 pt-3 pb-1"><input type="text" data-field="title" value="${f.title}" required class="w-full text-base bg-transparent outline-hidden placeholder:text-base-300 dark:placeholder:text-base-700" placeholder="Event title" aria-label="Event title"></div>
      <div class="px-4 pb-2 flex flex-col gap-2.5">
        ${labelled('calendar', 'Calendar', select('calendar', 'calendar', (isRead(calendarOf(f.calendar)) ? [calendarOf(f.calendar)] : writable()).map((c) => [c.id, c.name]), f.calendar))}
        <div><div class="mb-1 text-xs text-base-500">When</div><div data-when class="flex items-center gap-2 text-sm flex-wrap">${when(f)}</div></div>
        ${labelled('location', 'Location', html`<input type="text" data-field="place" value="${f.place}" aria-labelledby="event-location-label" class="${FIELD}" placeholder="Add location">`)}
        ${labelled('reminder', 'Reminder', select('reminder', 'alert', REMINDERS, f.alert))}
        ${labelled('repeat', 'Repeat', select('repeat', 'repeat', REPEATS, f.repeat))}
        ${labelled('description', 'Description', html`<textarea data-field="text" rows="3" aria-labelledby="event-description-label" class="${FIELD} resize-none min-h-[4rem]" placeholder="Add description">${f.text}</textarea>`)}
      </div>
      <div class="flex items-center justify-between px-4 pb-3 pt-1 gap-2">
        <div class="flex items-center gap-0.5 flex-1 min-w-0">${f.id ? html`<button type="button" data-do="delete" class="${QUIET_BUTTON}">Delete</button>` : ''}</div>
        <div class="flex items-center gap-2 shrink-0"><button type="button" data-do="cancel" class="${QUIET_BUTTON}">Cancel</button><button type="button" data-do="save" class="${MAIN_BUTTON}">${f.id ? 'Save' : 'Create'}</button></div>
      </div>
    </div>`;

    const swatches = (f) => {
      const swatch = (color) => html`<button type="button" data-color="${color}" class="size-6 rounded-full transition-all border-2 ${f.color === color ? 'border-base-800 dark:border-base-0 scale-110' : 'border-transparent hover:scale-110'}" style="background-color: ${color};" aria-label="${color}"></button>`;
      return html`${COLORS.map(swatch)}<label class="size-6 rounded-full overflow-hidden cursor-pointer border-2 transition-all ${COLORS.includes(f.color) ? 'border-transparent hover:scale-110' : 'border-base-800 dark:border-base-0 scale-110'}" style="background-color: ${f.color};" title="Custom color"><input type="color" data-field="color" value="${f.color}" aria-label="Custom color" class="opacity-0 w-0 h-0 absolute"></label>`;
    };
    const SMALL = 'shrink-0 text-xs text-base-500 transition hover:text-base-700 disabled:opacity-60 dark:text-base-400 dark:hover:text-base-200';
    const linkOf = (c) => `/api/v1/calendars/${c.id}/publish/${c.publish}.ics`;
    const publishing = (f, c = calendarOf(f.id)) => html`<div class="flex items-center gap-2"><div class="min-w-0 flex-1"><div class="text-xs text-base-500">Publish calendar</div><div class="text-xs text-base-400 dark:text-base-500">Anyone with the link can see this calendar’s events.</div></div>${T.toggle(!!c.publish, 'Publish calendar', T.raw('data-do="publish"'))}</div>
      ${c.publish ? html`<input type="text" readonly value="${linkOf(c)}" aria-label="iCal link" class="mt-1.5 w-full text-xs text-base-600 dark:text-base-400 bg-transparent outline-hidden truncate"><div class="flex items-center gap-3 mt-1"><button type="button" data-do="copy" class="${SMALL}">Copy</button><button type="button" data-do="reset" class="${SMALL}">Reset link</button><button type="button" data-do="ics" class="${SMALL}">Download .ics</button></div>` : ''}`;
    const calendarForm = (f) => html`<div class="m-auto max-w-full w-[30rem] mx-2 shadow-3xl min-h-fit scrollbar-hidden bg-base-0 dark:bg-base-900 rounded-3xl border border-base-0 dark:border-base-850">
      <div class="flex justify-between items-center dark:text-base-100 px-4 pt-3 pb-1"><h3 class="text-sm font-medium">${f.id ? 'Edit' : f.link ? 'Subscribe to calendar' : 'New Calendar'}</h3>${f.id && T.accessButton('ms-auto')}<button type="button" data-do="cancel" class="self-center shrink-0 ms-2" aria-label="Close">${icon('x', 'size-4')}</button></div>
      <div class="px-4 pb-2 flex flex-col gap-3">
        ${f.link && html`<div><label for="calendar-url" class="block mb-1 text-xs text-base-500">iCal link</label><input id="calendar-url" type="url" data-field="url" value="${f.url}" class="${FIELD}" placeholder="https://… .ics"></div>`}
        <div><label for="calendar-name" class="block mb-1 text-xs text-base-500">Name</label><input id="calendar-name" type="text" data-field="name" value="${f.name}" class="${FIELD}" placeholder="${f.link ? 'Name from the calendar' : 'Calendar name'}"></div>
        <div><div class="mb-1 text-xs text-base-500">Color</div><div data-colors class="flex items-center gap-2 flex-wrap">${swatches(f)}</div></div>
        ${f.id && calendarOf(f.id).source ? html`<div data-source>${sourced(calendarOf(f.id))}</div>` : f.id ? html`<div class="flex items-center gap-2"><div class="min-w-0 flex-1 text-xs text-base-500">Copy the events of an .ics file into this calendar.</div><button type="button" data-do="import" class="${SMALL}">Import .ics</button></div>
        ${(T.has('Calendar Publishing') || calendarOf(f.id).publish) && html`<div data-publish>${publishing(f)}</div>`}` : ''}
      </div>
      <div class="flex items-center px-4 pb-3.5 pt-2 gap-2">
        ${f.id && f.id !== 'personal' ? html`<button type="button" data-do="delete" class="${QUIET_BUTTON}">Delete</button>` : ''}
        <button type="button" data-do="cancel" class="ms-auto ${QUIET_BUTTON}">Cancel</button><button type="button" data-do="save" class="${MAIN_BUTTON}">${f.id ? 'Save' : f.link ? 'Subscribe' : 'Create'}</button>
      </div>
    </div>`;
    // Where a calendar comes from. This preview reaches no server, so the ones that are here stay as they are
    const sourced = (c) => { const isDav = c.source.type === 'caldav', at = c.source.at || new Date().setMinutes(0, 0, 0); return html`<div class="mb-1 text-xs text-base-500">${isDav ? 'CalDAV calendar' : 'Subscribed from'}</div><div class="text-sm truncate" title="${c.source.url}">${c.source.url}</div>${c.source.user && html`<div class="text-xs text-base-500 truncate">${c.source.user}</div>`}
      <div class="flex items-center gap-2 mt-2"><div class="min-w-0 flex-1 text-xs ${c.source.error ? 'text-red-500' : 'text-base-500'}">${c.source.error || `Updated ${new Date(at).toLocaleString('en-US')}`}</div>${T.has(isDav ? 'CalDAV Calendars' : 'Calendar Subscriptions') && html`<button type="button" data-do="refresh" class="${SMALL}">Refresh now</button>`}</div>`; };

    // ConnectCalDAVModal.svelte, with an account that is made up as everything in here
    const DAV = [['Family', '#ec4899'], ['Garden club', '#14b8a6']];
    const davForm = (f) => html`<div class="m-auto max-w-full w-[30rem] mx-2 shadow-3xl min-h-fit scrollbar-hidden bg-base-0 dark:bg-base-900 rounded-3xl border border-base-0 dark:border-base-850">
      <div class="flex justify-between items-center dark:text-base-100 px-4 pt-3 pb-1"><h3 class="text-sm font-medium">Add CalDAV account</h3><button type="button" data-do="cancel" class="self-center shrink-0 ms-2" aria-label="Close">${icon('x', 'size-4')}</button></div>
      <div class="px-4 pb-2 flex flex-col gap-3">${f.found ? html`<div class="flex flex-col gap-2">${DAV.map(([name, color]) => { const has = st.calendars.some((c) => c.source && c.source.type === 'caldav' && c.name === name); return html`<label class="flex items-center gap-2 text-sm"><input type="checkbox" data-dav="${name}" class="accent-blue-500" ${(has || f.found.includes(name)) && T.raw('checked')} ${has && T.raw('disabled')}><span class="size-2.5 shrink-0 rounded-full" style="background-color: ${color};"></span><span class="min-w-0 flex-1 truncate">${name}</span>${has && html`<span class="shrink-0 text-xs text-base-400">Added</span>`}</label>`; })}</div>`
        : html`${[['url', 'Server', 'caldav.example.com'], ['username', 'Username', 'you@example.com'], ['password', 'Password', '••••••••••']].map(([id, label, value]) => html`<div><label for="caldav-${id}" class="block mb-1 text-xs text-base-500">${label}</label><input id="caldav-${id}" type="text" readonly value="${value}" class="${FIELD}"></div>`)}<div class="-mt-2 text-xs text-base-400 dark:text-base-500">An account of this preview. In your Open WebUI, iCloud and Fastmail need an app password, made in your account settings.</div>`}</div>
      <div class="flex items-center px-4 pb-3.5 pt-2 gap-2"><button type="button" data-do="cancel" class="ms-auto ${QUIET_BUTTON}">Cancel</button><button type="button" data-do="dav" class="${MAIN_BUTTON}">${f.found ? 'Add' : 'Continue'}</button></div>
    </div>`;
    function addDav(f) {
      f.found.filter((name) => !st.calendars.some((c) => c.name === name && c.source)).forEach((name) => {
        const id = 'calendar-' + st.next++, color = DAV.find((one) => one[0] === name)[1], day = midnight(new Date());
        st.calendars.splice(-1, 0, { id, name, color, source: { type: 'caldav', url: 'https://caldav.example.com/you/' + name.toLowerCase().replace(/ /g, '-'), user: 'you@example.com' } });
        (name === 'Family' ? [['Call the grandparents', 3, 18, 19], ['Cinema with the kids', 9, 15, 17.5]] : [['Seeds and soil', 5, 10, 11.5], ['Work on the beds', 12, 9, 12]]).forEach(([title, days, from, to]) => st.events.push({ id: 'event-' + st.next++, calendar: id, title, start: plus(day, days).setMinutes(from * 60), end: plus(day, days).setMinutes(to * 60), allDay: false, place: '', text: '', alert: 10, repeat: '' }));
      });
    }

    function openForm(f) {
      const isEvent = f.kind === 'event', isDav = f.kind === 'caldav';
      const m = T.modal(isEvent ? eventForm(f) : isDav ? davForm(f) : calendarForm(f), '', () => { st.form = null; T.save(); });
      m.setAttribute('aria-label', isEvent ? f.title || 'Event' : isDav ? 'Add CalDAV account' : f.id ? 'Edit' : f.link ? 'Subscribe to calendar' : 'New Calendar');
      if (isEvent && isRead(calendarOf(f.calendar))) { m.querySelectorAll('[data-field], [data-do="date"]').forEach((el) => { el.disabled = true; }); m.querySelectorAll('[data-do="save"], [data-do="delete"]').forEach((el) => el.remove()); }
      T.on(m, 'change', '[data-dav]', (field) => { f.found = field.checked ? [...f.found, field.dataset.dav] : f.found.filter((name) => name !== field.dataset.dav); T.save(); });
      st.form = f;
      T.save();
      const publish = (on) => {
        calendarOf(f.id).publish = on ? Array.from({ length: 4 }, () => Math.random().toString(36).slice(2, 8)).join('') : '';
        T.fill(m.querySelector('[data-publish]'), publishing(f));
        T.save();
      };
      const recolor = () => { T.fill(m.querySelector('[data-colors]'), swatches(f)); T.save(); };
      T.on(m, 'input', '[data-field]', (field) => {
        const name = field.dataset.field;
        f[name] = name === 'allDay' ? field.checked : name === 'alert' ? Number(field.value) : field.value;
        if (name === 'allDay') T.fill(m.querySelector('[data-when]'), when(f));
        T.save();
      });
      T.on(m, 'keydown', 'input:not([type=checkbox])', (field, e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); save(m, f); } });
      T.on(m, 'change', '[data-field="color"]', recolor);
      T.on(m, 'click', '[data-color]', (b) => { f.color = b.dataset.color; recolor(); });
      T.on(m, 'click', '[data-do]', (b) => ({
        cancel: T.closeModal,
        access: () => T.openAccess('calendars', f.id, { back: { ...f } }),
        save: () => save(m, f),
        delete: () => remove(f),
        import: () => importIcs(f.id),
        dav() { if (f.found) { addDav(f); T.closeModal(); if (f.found.length) T.toast('Calendar created'); show(); } else openForm({ kind: 'caldav', found: DAV.map(([name]) => name) }); },
        refresh() { const c = calendarOf(f.id); if (!c.source.error) c.source.at = Date.now(); T.fill(m.querySelector('[data-source]'), sourced(c)); T.save(); },
        publish: () => publish(!calendarOf(f.id).publish),
        reset: () => publish(true),
        // What the link leads to in Open WebUI
        ics: () => T.exports.calendar(calendarOf(f.id), st.events.filter((e) => e.calendar === f.id)),
        copy: () => T.copy(linkOf(calendarOf(f.id)), 'Copied'),
        date: () => T.pickDate(b, f.day, (day) => { f.day = day; T.fill(m.querySelector('[data-when]'), when(f)); T.save(); })
      })[b.dataset.do]());
    }

    // A new event on a slot, or an hour from now on, or one that is there
    function openEvent(e, at) {
      const start = new Date(e ? e.start : at || Date.now()), end = new Date(e ? e.end : +start + HOUR);
      const later = Math.round((midnight(end) - midnight(start)) / 864e5);
      openForm({ kind: 'event', id: e && e.id, title: '', calendar: 'personal', place: '', text: '', alert: 10, repeat: '', allDay: false, ...e, day: iso(start), from: clock(start), to: clock(end), later, overnight: later === 1 && clock(end) < clock(start) });
    }

    function save(m, f) {
      const title = m.querySelector('[data-field="title"]');
      if (f.kind === 'calendar') {
        if (f.link) {
          let url;
          try { url = new URL(f.url.trim().replace(/^webcal:/, 'https:')); } catch { return T.toast('Enter a valid URL', 'error'); }
          st.calendars.splice(-1, 0, { id: 'calendar-' + st.next++, name: f.name.trim() || url.host, color: f.color, source: { type: 'ical', url: url.href, error: 'This preview loads nothing from other servers, so this calendar stays empty.' } });
          T.toast('Calendar created');
          T.closeModal();
          show();
          return;
        }
        if (!f.name.trim()) return T.toast('Name is required', 'error');
        if (f.id) Object.assign(calendarOf(f.id), { name: f.name.trim(), color: f.color });
        else st.calendars.splice(-1, 0, { id: 'calendar-' + st.next++, name: f.name.trim(), color: f.color });
        T.toast(f.id ? 'Saved' : 'Calendar created');
      } else {
        title.setCustomValidity(f.title.trim() ? '' : 'Please fill out this field.');
        if (!title.reportValidity()) return;
        const at = (time, days) => plus(new Date(f.day + 'T00:00'), days).setHours(...time.split(':'));
        const from = f.from || '00:00', to = f.to || from, past = !f.allDay && to < from;
        const event = { calendar: f.calendar, title: f.title.trim(), place: f.place.trim(), text: f.text.trim(), alert: f.alert, repeat: f.repeat, allDay: f.allDay, start: at(f.allDay ? '00:00' : from, 0) };
        // An end before the start is on the next day
        event.end = Math.max(event.start, at(f.allDay ? '23:59' : to, past ? Math.max(f.later, 1) : f.overnight ? 0 : f.later));
        if (f.id) Object.assign(st.events.find((e) => e.id === f.id), event);
        else st.events.push({ id: 'event-' + st.next++, ...event });
        T.toast(f.id ? 'Event updated' : 'Event created');
      }
      T.closeModal();
      show();
    }

    function remove(f) {
      const back = () => openForm(f);
      if (f.kind === 'event') {
        T.confirm('Delete Event', 'This action cannot be undone. Do you wish to continue?', () => {
          const event = st.events.find((e) => e.id === f.id);
          st.events = st.events.filter((e) => e !== event);
          T.toast('Event deleted');
          show();
          focusSlot(event.start);
        }, back);
      } else {
        T.confirm('Delete Calendar', (calendarOf(f.id).source || {}).type === 'caldav' ? `This removes "${f.name}" from Open WebUI. The calendar and its events stay on the server.` : `This will permanently delete the calendar "${f.name}" and all its events. This action cannot be undone.`, () => {
          st.calendars = st.calendars.filter((c) => c.id !== f.id);
          st.events = st.events.filter((e) => e.calendar !== f.id);
          st.hidden = st.hidden.filter((id) => id !== f.id);
          T.toast('Calendar deleted');
          show();
        }, back);
      }
    }

    const actions = {
      mini: (b) => T.popup(b, miniMonth, { align: 'start', cls: 'w-52 p-1.5' }),
      step(b) {
        const d = today(), by = Number(b.dataset.by);
        show({ date: +(st.view === 'month' ? new Date(d.getFullYear(), d.getMonth() + by, 1) : plus(d, st.view === 'week' ? by * 7 : by)) });
      },
      today: () => show({ date: Date.now() }),
      view: (b) => T.menu(b, ['day', 'week', 'month'].map((view) => ({ label: word(view), on: st.view === view, run: () => show({ view }) })), { cls: 'cal-views' }),
      calendars: (b) => T.menu(b, calendarsMenu),
      create: () => openEvent(),
      day(b) {
        show({ date: Number(b.dataset.slot), view: 'day' });
        if (b.dataset.first) focusSlot(Number(b.dataset.first));
      },
      hour: (b) => { st.date = Number(b.dataset.slot); openEvent(null, st.date); }
    };

    T.page('calendar', {
      title: 'Calendar',
      icon: 'calendar',
      draw(view) {
        root = T.el(html`<div class="flex flex-col w-full h-full max-h-full max-w-full"><nav class="flex h-8 shrink-0 items-center gap-1 px-2.5 drag-region select-none"></nav><div class="flex flex-1 flex-col min-h-0"></div></div>`);
        view.appendChild(root);
        T.fill(root.firstChild, nav());
        T.on(root, 'click', '[data-do]', (b) => actions[b.dataset.do](b));
        T.on(root, 'click', '[data-event]', (b) => {
          const e = shown[b.dataset.event];
          if (!e.run) return openEvent(st.events.find((x) => x.id === e.id));
          if (e.run.chat) T.chat(e.run.chat); else T.open('automations', { id: e.run.automation });
        });
        dragging();
        let later;
        root.addEventListener('scroll', (e) => {
          if (!e.target.matches('[data-hours]') || !root.offsetParent) return;
          st.scroll = e.target.scrollTop;
          clearTimeout(later);
          later = setTimeout(T.save, 200);
        }, true);
        if (st.form) setTimeout(openForm, 0, st.form);
      },
      // Each time it comes to the front, since automations may have run meanwhile
      shown: draw
    });
  },
});
