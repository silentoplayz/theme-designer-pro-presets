# What people find in the mock Open WebUI

The workspace, the library, the channels and the folders of the website's mock are filled from here, one file per item. `node scripts/mock-contents.js` packs them into `../contents.js`, which the pages load. Run it after a change. It stops at a link that leads nowhere, and `npm test` fails when the packed file is older than these.

People copy from these files, so everything in them has to be true and has to work: the CSS in Open WebUI, the tools in Python, the facts about Theme Designer Pro as its README has them.

| Folder | One file is | Its head |
|---|---|---|
| `notes/*.md` | a note | `title`, `by`, `access`, `age`, `made`, `tags`, `folder`, `readOnly: yes` |
| `canvases/*.json` | a canvas | `title`, `by`, `access`, `age`, `made`, `folder`, then `nodes` and `edges` |
| `pictures/*.svg` | a drawing for notes, chats and channels | nothing. Only shapes in it, no script and nothing from elsewhere |
| `artifacts/*.html` | an artifact, a small page | the same as a note's, in a comment at the top |
| `models/*.md` | a model, its text is the system prompt | `name`, `by`, `access`, `age`, `about`, `base`, `tags`, `temperature`, `knowledge`, `tools`, `skills`, `hidden: yes` if only Settings and the workspace show it, `start` with `\|` between the suggestions |
| `routers/*.md` | what a router model of Settings > Models answers. Its rules are in `search.js` | `name`. `## Color Coach` starts an answer of that model, with ` \| ` and a pattern of words behind it if only those call for it. `Asked:` is the one question it is for, `Next:` the follow-ups under it, and each of them needs an answer in the same file |
| `prompts/*.md`, `skills/*.md` | a prompt, a skill | `name`, `by`, `access`, `age`, `about`, `tags`, `on: no` |
| `tools/*.py` | a tool | its own lines at the top. Who made it, when, and behind a `\|` its access, is in `_about.md` |
| `functions/` | `_about.md`: who installed each function under Settings > Functions, when, and `off` if it is switched off. `<id>.json` are G30's other functions, as `scripts/mock-functions.py` gets them from openwebui.com. The preview shows them and doesn't run them | |
| `knowledge/<name>/` | a knowledge base with its files | `_about.md` |
| `channels/*.md` | what was said in a channel before today | `people`, `unread`, `private: yes`. With `access` it is a channel by permissions, not by members |
| `folders/*.md` | a folder, its text is the description | `name`, `icon`, `summary`, `access`, `knowledge`, `statuses` of its tasks, if they aren't Open WebUI's own |
| `chats/*.md` | a chat | `title`, `folder`, `days`, `made`, `access` if it is shared, and `archived: yes` if it is under Settings > Archived Chats |
| `shared/*.md` | a chat that somebody else shares, in Search under "Shared with you" | `title`, `by`, `days`, `access`. The questions stand under the name in `by` |
| `rated/*.md` | a chat of somebody else that they rated, for Settings > Analytics > Feedback | `title`, `by`, `days`, `grade` of 10, `reason`, `tag`, `comment`. `## Color Coach` starts an answer. Several answers to one question stand beside each other, and the first one is the rated one |
| `asked.md` | what is in the many chats that Analytics and the list of a person's chats count | nothing. `## Color Coach: Contrast of {theme}` is the model and the title, `{theme}` a theme of the gallery. A new one is counted once `USED` in `places.js` has its title |
| `memories.md` | what Open WebUI remembers about the visitor, under Settings > Personalization | nothing. `## People` is a path, shown as a folder there, and `- context, 12d: text` one memory in it. The other type is `user` |
| `system-model.md` | the prompts under Settings > System Model | nothing. `## Title Generation Prompt` is the row it stands in. Open WebUI fills in `{{MESSAGES:END:6}}` and the like, and reads the JSON it asks for, so both have to stay |
| `tasks/*.md` | a task, its text is the description | `title`, `folder`, `number`, `status`, `priority`, `by`, `for`, `due` in days from today, `tags`, `age`, `made`, `since` for how long it has had its status |
| `comments/*.md` | what people said about a note, a chat, a canvas or something in the workspace | `on: note start`, `chat first-theme`, `canvas tabs`, `prompts Review my CSS` |
| `machines/<name>/` | a machine: the files its file browser shows | `_machine.json`: what its Settings say, who may use it, `ages` of its files, and `fromRepo` for files that come from this repository. `clones` are folders that Git keeps, with the files of `fromRepo` in them as the last commit, and `edits` is what was changed in one since, `[before, after]`. With `repo: true` the machine is this repository: its files are the ones on `main` at the moment, to read only |
| `teams/*.md` | a team, its text is the description | `name`, `code`, `icon`, `parent`, `private: yes`, `by`, `made`, `owners`, `members`, and `pinned: folder Theme work` from what it has access to |

Theme Designer Pro and its Launcher have no copy here. Their name, version, description and valves are packed from `event-function/` and `launcher/`, so run the script after a change there too. Their code comes from GitHub, from `main`, when somebody opens it in the mock. The code of Theme Gallery comes from its author's website; after a new version there, change `functions/theme_gallery.json`.

`access` says who may see a thing and who may change it: `private`, or a list such as `public, team Design write, group Reviewers, Mia Chen`. Without `write` they can only read. `public` is everyone who is signed in. The script stops where it is missing. A team's page shows what the team has access to, and the groups are the ones in the mock's Settings: Theme editors and Reviewers.

On a machine, `plan.docx.md`, `plan.xlsx.md`, `plan.pdf.md` and `plan.pptx.md` are documents written in Markdown, and the mock makes real ones out of them for a download. A sheet is a table under a heading with its name, and a slide is what stands under a `# ` heading. What people said in a document stands at its end, written as in `comments/`, and the passage of a sheet is a cell, `> Grays!B2`.

`age` and `made` say how long ago something changed and was made: `40m`, `5h`, `12d`. An item with the name of one that `workspace.js` holds adds to that one.

In a task and in `comments/`, `## Mia Chen, 1d` starts a comment and `### You, 3h` an answer to it. In `comments/`, a first line with `>` is the passage it is about, word for word, or a line of a box on a canvas. Only people who may see a thing can say something about it. In a channel, `## Mia Chen, 212d 14:02` starts a message, `### You, 212d 14:10` a reply in its thread, and a line such as `+ 👍 3 mine, 🎨 1` holds the reactions. In a chat, a code block marked `output` right behind another one is what that one prints on **Run**. `## You` and `## Preview Model` take turns, and `## Next` lists follow-ups, which need an answer in `MOCK_REPLIES` in `preview.js`.

Links go to things in the mock, or do something:

| Link | What it does |
|---|---|
| `/notes/start`, `/canvases/layers`, `/artifacts/contrast-checker`, `/channels/help`, `/chats/oklch`, `/tasks/link-color`, `/teams/design`, `/workspace/skills` | opens it |
| `![A harbor](/pictures/harbor)` | shows that picture. In a note it stands alone in its line |
| `/themes/koi_pond` | puts that theme of the gallery on, in the Studio around the mock |
| `/palette/192-20-15` | sets hue, chroma and lightness there |
