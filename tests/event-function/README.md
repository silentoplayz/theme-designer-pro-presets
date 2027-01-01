# Event function tests

End-to-end tests for the Theme Designer Pro event function. [`e2e.js`](e2e.js) installs [`event-function/theme_designer_pro_event.py`](../../event-function/theme_designer_pro_event.py) on a running Open WebUI through its API, the way an admin would, and drives real pages in headless Chrome.

They cover how a theme reaches each page:

- the instance theme on app pages
- what a sign-in page shows under **Show on Auth Pages**, **Only on Auth Pages** and the **Enable Auth Page Theming** valve
- signing in without a reload, and signing out
- a personal save made before a page claims its live stream still reaching it, with nothing fetched twice
- a personal theme replacing the instance theme, its custom CSS included, and **Use instance theme** reaching an open page live
- a Canvas FX animation starting on app pages and staying off where it's hidden
- a running Canvas FX reading no layout and running no timers on an idle chat or Workspace page, the calm column following a sidebar toggle within 300 ms and Widescreen Mode, and a script's message count leaving out an open edit box and following the chat in view
- a mode switch from Open WebUI's Settings and from `window.applyTheme` alone repainting, another tab's switch reaching the page, and a mode another script writes to `<html>` being put back
- deleting a gallery theme, **Wipe CSS Snippets** and **Wipe Canvas Presets** leaving the live theme alone
- Sync between two modes of the same gallery theme leaving off what was left out of the theme, copying a color changed since, giving each mode the theme's own version of the rest, and its dialog marking exactly the parts it changes
- the dot in Settings on the **Themes** tab whose theme is in use, and the ring a user without the Admin tab sees for the instance theme
- the Settings tabs scheduling no work while a chat page's content changes, and `/admin` opening Settings, whose admin **Themes** tab has the designer
- the designer opening without errors, with nothing to undo
- a theme update asking before it switches on parts left out in Apply Library Theme, one by one and through Update All, and a theme in use whole updating without that question
- an update reaching its own theme when others were installed since it was found or while it asks, and installing nothing, with a notice, once another designer changed the gallery
- another designer's gallery change surviving everything here that saves the gallery: a dialog that was open, an import or install that was downloading, a reset with a backup, a theme from a chat, a save still waiting its half second and the one a designer sends as it opens, with a notice when a change made here was left out
- the same while the designer still loads its fonts, for the theme too, and with a live connection that never opens, where the designer still saves what is changed in it and showing another mode saves nothing
- a theme saved elsewhere surviving a designer that waits with its reload for an open dialog: following another tab's mode, saving its own theme to the gallery, which still works, and Delete, Apply Library Theme and both resets, which say that nothing was changed. Another test does the same for Delete All Themes, Selective Sync, a reset with a backup, the question after an import, a theme saved as JSON and a CSS snippet, for everyone and in a personal designer
- a theme applied from a dialog that was open while the gallery changed elsewhere, linked to no other theme, and a download for the gallery that such a reload cuts off, which the page then says
- a chat theme applied to a gallery that already has themes, for everyone, in one mode, as a personal theme and with an empty gallery: it is in the gallery first and once, and it, the other modes and **Undo** are linked to the right themes, also when another theme got in before **Undo**. With a gallery saved elsewhere in between it is refused and changes nothing. When the server doesn't take its gallery entry it is applied without a link, and the other modes keep theirs
- a change made right after the designer opened not making it reload for the save it opens with, in the theme and in the gallery
- **Use instance theme** deleting the pictures uploaded for the personal theme, one still uploading too, and leaving everyone else's and the gallery
- a Factory Reset deleting the uploaded pictures of its own theme, everyone's or a personal one, and saying before it that no backup has them
- a Factory Reset that stays: with the designer open in another browser, waiting there with a dialog, or opened there later, and a personal designer that saves its next change
- a theme whose files the server lost coming back from a browser with a copy, but none from before a reset. A function that the test adds and removes again deletes the files
- Apply Library Theme, Edit Theme with its JSON, Overwrite, Delete and the question after an import staying with their theme while an install or another import lands, the second of two identical themes included, and saying so when that theme is gone. An install that lands while files are being read stays, and the Diff in the list of updates compares with its own theme
- a change right before a script takes the page away, as signing out does, sent before the browser asks, so that it is saved whatever the answer
- a change made with only the mouse wheel reaching another open designer
- a gradient of any type at Strength 0 leaving every color of a chat, of Settings and of the designer as it is without one, and a weak one hardly touching the sidebar
- several questions at once asked and answered one after the other, a double click on a button or the backdrop answering only one
- the list of updates: a double click on a row's Update installing it once, Update All leaving out what its row has updated, is updating or ignores, a row usable again after a failed download or a no, a newer list staying usable when updates from the one before it finish and no longer offering what they updated, and Update All keeping to the list it was started from
- a theme keeping its OLED and Her through every save, with nothing of them in the designer, the pages' CSS or `loader.js`
- a link of a Launcher before 2.0 changing nothing, with a notice to update the Launcher, and **Undo** of a chat theme applied before an update to 1.30 changing nothing and saying so
- a chat theme signed the way the Launcher signs one refused when its custom CSS fetches (escaped `url()`, `image-set()`, `@import`, `src:`), and applied when it uses only quoted `data:` URLs. [`css-cases.js`](css-cases.js) lists more of both, and the [Launcher's tests](../launcher/) put its own check through the same list
- a theme update saying so first when it changes a script or CSS or switches it on, and not when only colors change
- the animation of a theme started in the designer running in the app only until **Shows on** says otherwise, an update leaving that choice as it is in the gallery and in the applied theme, and the question about a script saying when it runs on the sign-in page too
- a theme from a file, the clipboard, a link or anybody's address coming in with its animation in the app only, with a notice; one that this repository has published coming in as it is, and one from an address that only looks like that (a fork, another owner, host, port, branch or folder, a commit or a pull request under this repository's address, a redirect) in the app only; a gallery backup from disk coming in exactly as it was saved; and Community Themes going by the same rules
- a theme with its palettes under `oklch` and its locks in a list, the shape of the oldest versions, coming in with its colors, from a file and out of an old gallery
- a theme's first animation out of an update coming in as from an import, or where the theme's other modes have theirs, in the gallery and in the applied theme, whatever is answered to **Use what you left out?**; and every question before an update, **Update All**'s included, naming the sign-in page when a script would run there
- a gradient that differs only in its type, angle, strength, animation or speed being imported, a gallery staying empty once its last animation was deleted, and palette steps from a theme file without a list of locks staying when a slider moves
- what the designer says uses each accent, and **Use accents in Open WebUI** coloring links, switches, quotes, marked text and the open page of Settings in Dark and Light, live, but not the designer itself
- **Manual Overrides** setting Open WebUI's white and black by their old names and their new ones, with the palette on and off, in Dark, Light and System, but not the palette's steps while it is on, and a person's own Theme Colors winning over them
- the contrast report rating the colors that a page really gets in each mode, with **Manual Overrides** on the palette's steps and the palette on or off
- **Random** giving a mesh a nearly black base, dark numbers on light palette steps however the color is written, and an empty strength of a background picture meaning all of it
- a saved theme or gallery that can't be read for a moment, everyone's or a personal one: the designer doesn't open, nothing is saved over the file, and the designer opens again once it can be read. With no files at all it opens as on a fresh install
- **Designer URL** changed to `/`, to an address of Open WebUI's own or another plugin's and to a free one: Open WebUI's pages and API and the other plugin keep answering, the designer moves, and its earlier address stops, except for the theme that open pages read there. An update of the function replaces the routes of the version before it
- the designer showing in a frame on Open WebUI's own pages only
- a personal theme full of section markers saving as fast as any other
- Undo right after typing in an editor or turning a slider with the wheel undoing just that step, and Redo bringing it back
- an Animation Settings control changed right after typing in the Canvas FX editor keeping its value and focus
- a save in another designer reloading this one only once it stops typing and every save it queued has gone out, with what was typed saved and the last save's whole theme winning
- a designer whose live connection got a proxy's 502 reconnecting, and reloading for a save made while it was down but not again once it holds that save
- a designer that hears late what was saved before its own first saves not taking that for another designer's, and reloading when somebody went back to a version it had replaced
- an open page having the custom CSS of the theme that is current, whether a save arrives twice, out of order or without a change to it, none of the instance's under a personal theme, and a browser that can't read CSS aside keeping what it has until the next load
- a save made while a page's first live connection fails reaching it, a proxy's sign-in page changing nothing, and a personal theme back once the function is on again
- an animation that throws hearing of each mouse move once, one that fails as it starts resting until the theme has another, and one whose frame is loaded again hearing everything again but the pointer's moves
- in Settings, the Tab key getting into the designer, and one open tab, also after Cancel to leaving unsaved changes and after a search from before or after the designer was opened
- a designer opening with nothing to undo, **Ctrl+Z** on a slider, a switch or a color undoing one change, also while it is held, and in a text only the typing. A choice that is made already, a reset at the start and a move there and back add no step and leave **Redo** and the gallery theme's mark
- marks staying right when another entry is deleted, through **Undo**, **Reset** in Animation Settings and a reload, and the instance's theme staying the instance's when a user saves it to their gallery
- an import naming each file it left out, in one message for files of several kinds that wraps in a narrow window, and a pasted backup offered when only a preset in it is new
- what the designer says and shows: messages in front of the Docs and dialogs, line numbers, the badge after a 503, a gallery theme without a name, what the Sync dialog says differs, the focus in lists, and what a screen reader is told is chosen
- an app page doing no theme work while nothing changes, and a change in the designer reaching an open page in well under two seconds
- a model's background image hidden by the instance theme, live and after a page load, a folder's by a personal theme on that folder's page, the Chat Background Image hidden and then faded to 40%, and behind a Canvas FX animation by default, only while one runs and unless the theme turns it off, Open WebUI's dimming layer thinned by Dimming together with each image's opacity, and the sign-in page's picture: set by an admin only, served to signed-out visitors, drawn at its opacity, and gone with Enable Auth Page Theming off
- a change the server refuses kept like one that failed to get there: as a draft, or behind **Retry** in a personal designer, also through a reload. A designer whose own first save is refused only says so
- a gallery change the server didn't take going out again with **Discard** and **Use instance theme**, staying through a Global Reset, and named on the next page when it is lost, and the browser asking before one that was refused is left
- a draft with room for the theme alone coming back after a reload, and one too large for the browser saying so and asking before it is left
- the live theme linked to no other gallery theme after the gallery changed under a draft that is discarded or published
- Edit Theme staying open without a name and handing what was typed to its JSON, a Factory Reset the server doesn't take saying so, files with their ending in capitals imported, and custom CSS with half an emoji saved
- a theme saved to the gallery ticked in the other mode too, but not where that came from another theme
- an update asking before it replaces accents changed since, and leaving a mode alone that got its palette from another mode
- themes from several cards in one chat undone one by one, also the same theme for Dark and then for Light
- a designer that missed a save while another worker couldn't tell it, reloading for the next one that opens, and only then
- Surfaces staying in the app while the animation and the gradient show on the sign-in page only
- **Follows Theme** only beside an animation that takes the theme's colors
- `HEAD` for an uploaded picture answering what `GET` does, without the picture
- the website: its full-screen preview running an animation without an origin and telling it of the pointer, the size and the chat, and its docs page drawing a diagram once it is near. The **Themes** tab in its preview works on the home page, in the Studio and in the gallery: a pick reaches the page's own controls, and the tab stays where it was. Its Controls menu stays at its button as its sections open. These four need no Open WebUI
- the Themes widget: there for every user only while its valve, personal themes and community themes are on, removed and back with the function, a click changing the person's own theme alone, **Undo** bringing back what was there before and taking a new theme out of the gallery again, a theme in the gallery not coming twice, no answer to any other page that asks, and no widget, with everything else working, on Open WebUI 0.14.0
- a theme file keeping every setting through the Studio and the designer: every gallery theme and the [theme format](../../schemas/theme-format.md)'s fixtures go through the Studio's Download button and the designer's import and export, and must come out as the other side wrote them
- an animation picked in the Studio starting in the app only, also from a shared link or in a theme that began as a gallery theme, and one that came with a gallery theme or a file staying where that has it
- on a phone: a dialog inside the screen at 360 and 390 wide, no tips for a finger, buttons large enough to hit, and the field typed in staying in sight when the keyboard comes and goes
- the designer by keyboard and for screen readers: the focus after a search, a filter, the last Undo and a check for updates, the looks of Surfaces by the arrows, and what the pads, a search and a delete say

The themes they save are markers, not palettes: each CSS section sets one custom property on `<html>` (`--tdp-vars`, `--tdp-structural`, `--tdp-gradient`, `--tdp-custom`) to the theme's name, so a test reads exactly which parts of which theme reached a page.

## In CI

[`event-function-tests.yml`](../../.github/workflows/event-function-tests.yml) runs them on every push to `main` and every pull request that changes the function, the tests, the theme schema or spec, the Studio, the website's preview or the Launcher, and weekly. It runs them against Open WebUI's latest release, the oldest one the function supports (v0.14.0), and the dev branch, where a failure warns of what the next release breaks without failing the run.

## Locally

They need a fresh, throwaway Open WebUI. They sign up its first account as admin, install the function and overwrite its themes, so never point them at an instance you use.

They work with Open WebUI 0.14.2 and later, where a browser is signed in only by cookies, and with older releases, where the token sits in the browser's storage. They tell the two apart by whether Open WebUI has a browser session refresh route. On 0.14.2 and later each test browser signs in through Open WebUI's own sign-in call, bringing the device cookie of the account's last sign-in so Open WebUI's limit of 15 sign-ins per account in 3 minutes isn't reached. The suite's own API token lasts 15 minutes there, so the suite signs in again before a test when it has less than 5 left. The few checks that need a browser signed in without a cookie run only on older releases.

A test of something Open WebUI added after 0.14.0 asks `since('0.14.1')`, or the release that added it, and on older ones checks what they do instead or leaves that part out, with the reason beside it.

```bash
docker run -d --rm --name tdp-tests -p 127.0.0.1:3000:8080 \
  -e WEBUI_SECRET_KEY=tests -e ENABLE_OLLAMA_API=false -e ENABLE_OPENAI_API=false -e OFFLINE_MODE=true \
  ghcr.io/open-webui/open-webui:main
npm ci
npm install --no-save playwright-core@1.56.1
BASE_URL=http://127.0.0.1:3000 node tests/event-function/e2e.js
docker stop tdp-tests
```

The whole suite takes about 45 minutes. `PART=2/6` runs every sixth test from the second on, so six containers with a part each are done in a sixth of the time.

They need Google Chrome installed. `ONLY=<pattern>` runs the tests whose names match, and `FUNCTION_FILE=<path>` tests another copy of the function. `TEST_BROWSER=firefox` runs them in Firefox instead, all but the six that need Chrome's DevTools or its clipboard permission. That needs the Firefox that belongs to your Playwright (`npx playwright-core install firefox`; before Playwright 1.65 its Firefox asks nothing when a page is reloaded, and one test fails for that). `PLAYWRIGHT_MODULE=<path>` picks another `playwright-core`. `WEBUI_SECRET_KEY` is the container's, `tests` when unset: the tests of chat themes sign them with it.

## Audit

The function file starts with a guide to what it does to an Open WebUI: every route and who may use it, every file, browser storage key and address it asks, and words to search for with the only places they are in. [`audit.py`](audit.py) reads the guide and the code and fails when they disagree, so a new route or `fetch` that isn't listed there doesn't get through. It needs only Python and is part of `npm test`.

```bash
python3 tests/event-function/audit.py            # check
python3 tests/event-function/audit.py --prove    # also try contradictions, and expect each to be found
```

## Golden check

[`golden.py`](golden.py) proves a refactor kept the function's behavior. It runs the function's pure code over every theme in [`themes/`](../../themes) and the [theme format](../../schemas/theme-format.md)'s fixtures and compares the results with the files in [`golden/`](golden), one per theme plus a few for the cases that need no theme. One of those, `rules.txt`, has a section for each bug fixed before: what the fix makes the function do, on the smallest input that shows it. It also checks a list of promises that are either kept or broken, such as a save made from an older theme being refused before anything is written. It needs no Open WebUI, only node, Google Chrome, playwright-core and pydantic, and takes about 12 seconds.

```bash
npm install --no-save playwright-core@1.56.1
python3 tests/event-function/golden.py            # check
python3 tests/event-function/golden.py --update   # write the golden files again
python3 tests/event-function/golden.py --promises # only the promises, without a browser
FUNCTION_FILE=<path> python3 tests/event-function/golden.py
```

It reads three parts out of the function file and runs them as they are:

- the designer's JavaScript, in a blank page in headless Chrome: a theme file's import (`Format`), all four sections `Css.sections` writes for every mode, the contrast report, the accents, the Canvas FX settings parser, and the sanitizers and parsers on values the code was written to refuse
- the script of every page: the CSS a sign-in page and an app page get in each mode, from the sections in the state, from the flat CSS alone and for a personal theme, plus its smaller helpers
- the Python side, with stubs for the two `open_webui` modules it imports at load (`JSONCodec` is the `json` module, `DATA_DIR` a temporary folder): a theme saved the way the save route saves it, then `delivered()`, `/theme.css`, `/state.json` and the `/static/custom.css` fragment under every combination of Enable Canvas FX and Enable Auth Page Theming, what is taken out of a state, `is_balanced` and the shared-asset registry's `asset_compose`

A difference fails it, printed once per distinct change with every theme it affects. A function it runs that has been renamed or removed fails it too, by name, rather than being skipped: point `golden.py` at the new name. When a change is meant to change the output, run `--update` and read the diff of `golden/` before committing it.

Beyond the cases in `rules.txt`, it doesn't cover what needs Open WebUI's page or a browser's timing: the designer's DOM and event handlers, Canvas FX running, live updates over SSE, Redis, the routes themselves and the admin tab scripts. Those are the end-to-end tests above. Contrast ratios and colors come from Chrome's own color conversion, so a Chrome update could move one by a rounding step.
