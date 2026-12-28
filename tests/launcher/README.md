# Launcher tests

End-to-end tests for the [Theme Designer Pro Launcher](../../launcher/). [`e2e.js`](e2e.js) installs the event function and the Launcher on a running Open WebUI through its API, gives a model the Launcher with native function calling, and chats with it in headless Chrome. The model is [`scripted_model.py`](scripted_model.py), an OpenAI-compatible stub that calls the Launcher's tools with fixed arguments, so the tests need no real model.

They cover:

- a described theme showing a card, not the designer, with the catalog animation it asked for and glass panels
- **Preview** opening a larger live preview, with the chat's frame growing to fit it
- **Apply** putting the theme on the user's own theme and adding it to their gallery, with the open page following live; **Undo** going back to the instance theme; applying it again without adding it twice; a gallery that already has themes, where the theme goes first and **Undo** links the earlier ones again
- the card painting its preview in the colors the page gets once the theme is applied, in Dark and Light, for a theme lighter than usual (the arithmetic behind it is compared with the designer's in [`tests/previews`](../previews/))
- a theme changed after signing, or another account opening the signed link, applying nothing
- a still theme getting the gradient, and a theme for one mode leaving the other alone, also after the same theme went to that one
- a theme for OLED going to Dark, on black, and one for Her to Light, and the theme naming the Open WebUI it was made for
- an admin's theme "for everyone" changing the instance theme, with its animation in the app only until **Shows on** in the designer says otherwise
- asking to open the designer still opening it in the chat
- the card without **iframe Sandbox Allow Same Origin**: it previews and names the setting and where it is, and **Apply** stays off. Asking for the designer says the same
- the card on a phone-sized screen
- an animation the model wrote, previewed in the card and applied to the page, running isolated: a probe script that reaches for the server every way an attacker would (requests spelled to slip past the Launcher's check, `eval`, `import()`) paints red when nothing got through, and the test reads the color in the card, on the page and after a reload
- a script or stylesheet that breaks the rules going back to the model as "Not built", with no card, and stylesheets that fetch nothing getting one: the list both checks have to agree on is [`css-cases.js`](../event-function/css-cases.js)
- **Apply** refusing an animation the model wrote on a Theme Designer Pro older than 1.18.0 (set `OLD_FUNCTION_FILE` to a 1.17.0 copy of the function, for example `git show 9be0307:event-function/theme_designer_pro_event.py > /tmp/tdp-1.17.0.py`; skipped without it)
- the [theme-designer-pro skill](../../skills/theme-designer-pro/) importing into Open WebUI with every file, as the Workspace's folder import sends it
- the skill's animation template building, previewing and applying isolated

## Without an Open WebUI

[`check.py`](check.py) loads the Launcher with stand-ins for what it imports. It checks that no text keeps the Launcher's checks busy, that the Launcher opens the designer where the event function serves it, that animations from another catalog run isolated, that the catalog is asked for through the server's proxy, and that Open WebUI can read its header and its parameters. It needs only Python, takes a second, and is part of `npm test`.

```bash
python3 tests/launcher/check.py
```

## Locally

They need a fresh, throwaway Open WebUI whose only OpenAI connection is the stub. They sign up its first account as admin and change its themes, so never point them at an instance you use. The animated backgrounds come from this repository's catalog on GitHub, so the Open WebUI container needs internet access.

They work with Open WebUI 0.14.2 and later, where a browser is signed in only by cookies, and with older releases. [`open-webui.js`](../open-webui.js), which the [event function's tests](../event-function/) use too, signs in both ways.

```bash
docker network create tdp-launcher
docker run -d --rm --name tdp-stub --network tdp-launcher -v "$PWD/tests/launcher:/stub:ro" python:3.12-slim \
  sh -c "pip install -q fastapi uvicorn && uvicorn scripted_model:app --host 0.0.0.0 --port 8000 --app-dir /stub"
docker run -d --rm --name tdp-launcher-tests --network tdp-launcher -p 127.0.0.1:3000:8080 \
  -e WEBUI_SECRET_KEY=tests -e ENABLE_OLLAMA_API=false -e ENABLE_OPENAI_API=true \
  -e OPENAI_API_BASE_URLS=http://tdp-stub:8000/v1 -e OPENAI_API_KEYS=test -e BYPASS_MODEL_ACCESS_CONTROL=true \
  ghcr.io/open-webui/open-webui:main
npm ci
npm install --no-save playwright-core@1.56.1
BASE_URL=http://127.0.0.1:3000 node tests/launcher/e2e.js
docker stop tdp-launcher-tests tdp-stub && docker network rm tdp-launcher
```

They need Google Chrome installed (`CHROME_PATH` points at another copy). `ONLY=<pattern>` runs the tests whose names match, and `OUT=<folder>` keeps their screenshots.

`BYPASS_MODEL_ACCESS_CONTROL=true` lets the test user reach the stub's model through the Launcher-equipped model the tests create.
