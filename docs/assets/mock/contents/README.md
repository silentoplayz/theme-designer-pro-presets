# What people find in the mock Open WebUI

The workspace, the library, the channels and the folders of the website's mock are filled from here, one file per item. `node scripts/mock-contents.js` packs them into `../contents.js`, which the pages load. Run it after a change. It stops at a link that leads nowhere, and `npm test` fails when the packed file is older than these.

People copy from these files, so everything in them has to be true and has to work: the CSS in Open WebUI, the tools in Python, the facts about Theme Designer Pro as its README has them.

| Folder | One file is | Its head |
|---|---|---|
| `notes/*.md` | a note | `title`, `by`, `age`, `made`, `tags`, `folder`, `readOnly: yes` |
| `canvases/*.json` | a canvas | `title`, `by`, `age`, `made`, `folder`, then `nodes` and `edges` |
| `pictures/*.svg` | a drawing for notes, chats and channels | nothing. Only shapes in it, no script and nothing from elsewhere |
| `artifacts/*.html` | an artifact, a small page | the same as a note's, in a comment at the top |
| `models/*.md` | a model, its text is the system prompt | `name`, `by`, `age`, `about`, `base`, `tags`, `temperature`, `knowledge`, `tools`, `skills`, `start` with `\|` between the suggestions |
| `prompts/*.md`, `skills/*.md` | a prompt, a skill | `name`, `by`, `age`, `about`, `tags`, `on: no` |
| `tools/*.py` | a tool | its own lines at the top. Who made it, and when, is in `_about.md` |
| `functions/` | only `_about.md`, for Theme Designer Pro in Settings > Functions | |
| `knowledge/<name>/` | a knowledge base with its files | `_about.md` |
| `channels/*.md` | what was said in a channel before today | `people`, `unread`, `private: yes` |
| `folders/*.md` | a folder, its text is the description | `name`, `icon`, `summary`, `knowledge`, `statuses` of its tasks, if they aren't Open WebUI's own |
| `chats/*.md` | a chat | `title`, `folder`, `days`, `made` |
| `tasks/*.md` | a task, its text is the description | `title`, `folder`, `number`, `status`, `priority`, `by`, `for`, `due` in days from today, `tags`, `age`, `made`, `since` for how long it has had its status |
| `teams/*.md` | a team, its text is the description | `name`, `code`, `icon`, `parent`, `private: yes`, `by`, `made`, `owners`, `members`, then what is shared with it by name: `folders`, `models`, `knowledge`, `prompts`, `skills`, `tools`, and `pinned: folder Theme work` |

Theme Designer Pro and its Launcher have no copy here. Their name, version, description and valves are packed from `event-function/` and `launcher/`, so run the script after a change there too. Their code comes from GitHub, from `main`, when somebody opens it in the mock.

`age` and `made` say how long ago something changed and was made: `40m`, `5h`, `12d`. An item with the name of one that `workspace.js` holds adds to that one.

In a task, `## Mia Chen, 1d` starts a comment and `### You, 3h` an answer to it. In a channel, `## Mia Chen, 212d 14:02` starts a message, `### You, 212d 14:10` a reply in its thread, and a line such as `+ 👍 3 mine, 🎨 1` holds the reactions. In a chat, a code block marked `output` right behind another one is what that one prints on **Run**. `## You` and `## Preview Model` take turns, and `## Next` lists follow-ups, which need an answer in `MOCK_REPLIES` in `preview.js`.

Links go to things in the mock, or do something:

| Link | What it does |
|---|---|
| `/notes/start`, `/canvases/layers`, `/artifacts/contrast-checker`, `/channels/help`, `/chats/oklch`, `/tasks/link-color`, `/teams/design`, `/workspace/skills` | opens it |
| `![A harbor](/pictures/harbor)` | shows that picture. In a note it stands alone in its line |
| `/themes/koi_pond` | puts that theme of the gallery on, in the Studio around the mock |
| `/palette/192-20-15` | sets hue, chroma and lightness there |
| `/site/gallery` | opens a page of the website. The names are in `openSite` in `ui.js` |
