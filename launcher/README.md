# 🚀 Theme Designer Pro Launcher

The Launcher is a companion Tool for the [Theme Designer Pro event function](../event-function/). It lets you theme Open WebUI from a chat. Describe the theme you want, such as _"make my chat a koi pond"_ or _"a lantern festival at night"_, and the chat model builds a whole theme: a palette and accents in your colors, an animated background from the catalog or one it writes for you, and frosted glass panels so the background shows through. The chat shows it as a card with a live preview. Press **Apply** and your chat changes in place.

Give the model the [**theme-designer-pro** skill](../skills/) as well, and it knows how to design a good palette and how to write a new animation when the catalog has nothing that fits.

![A chat with the Launcher: the user asked for a koi pond lagoon, and a card named Honu Lagoon shows a live preview, Applied and Undo, while koi swim behind the chat and its panels have turned to frosted glass.](screenshots/applied.png)

Everyone gets their own personal theme this way, and admins can also change the instance theme that every user sees.

The Launcher is on the Open WebUI community platform as [Theme Designer Pro Launcher](https://openwebui.com/posts/467b9ac8-731b-4d60-bafe-9fb4e2dfda35).

---

## 💬 What you can ask

| Ask | What happens |
|---|---|
| _"Make my chat a koi pond"_ | A card shows the new theme with a live preview: a turquoise palette, the **Koi Pond** animation and glass panels. **Apply** puts it on your personal theme and adds it to your Theme Gallery. **Undo** puts back the theme you had. |
| _"A lantern festival at night"_ | Nothing in the catalog fits, so the model writes a new animation (with the skill, a good one). The card marks it "(new)", explains that it runs isolated, and has **View code**. |
| _"Give me a warm copper theme"_ | A still theme: the palette and a matching gradient. |
| _"Something cozy with falling leaves, for everyone"_ | For an admin, the card applies to the instance theme every user sees. A user who asks for _"everyone"_ still only changes their own theme. |
| _"A dark purple theme, just for Dark mode"_ | The card applies to one mode, Dark or Light, and leaves the other alone. Ask for _"OLED"_ to get a Dark mode on black. |
| _"Open Theme Designer Pro"_ | The designer opens inside the chat, for working on a theme by hand. This is the only time the Launcher shows the designer in a chat. |

**Preview** opens a larger live preview in the card, a small Open WebUI page in the theme, with a Dark and Light switch. Nothing changes until you press **Apply**.

![The card's preview: a small Open WebUI page in the Honu Lagoon theme, with koi swimming behind a glass sidebar, a user bubble and the message box, and a Dark and Light switch.](screenshots/preview.png)

### Where the animations come from

Most come from this repository's [catalog](../canvas-fx/) of Canvas FX scripts: koi ponds, deep oceans, aurora, rain and lightning, falling leaves, snow, fireflies, embers, starry constellations, a synthwave sun, matrix rain and more. The chat model describes the background it wants, and the Launcher, on your server, picks the closest one by its name and description.

When nothing fits, the chat model can write a new animation. That's code that runs in the browser of everyone who sees the theme, so it's held to strict rules:

- **The Launcher checks it first.** A script that uses the page, browser storage or the network, breaks the [house standard](../canvas-fx/README.md)'s hard rules, or leaves the template's shape (a header block, at least four settings, one message handler) never reaches you: the Launcher sends the problem back to the model to fix.
- **It runs isolated.** Theme Designer Pro 1.18.0 and later run it in a sandboxed frame with no origin and a policy that allows no requests. It can draw, but it can't reach your account, the page or the network. It never falls back to running on the page itself. The card's preview runs every animation the same way.
- **You see it before it runs on your page.** The card marks it "(new)" and has **View code**, and nothing changes until you press **Apply**. On an older Theme Designer Pro, **Apply** refuses it and asks you to update.

An admin can turn off **Model Written Animations** to keep to the catalog, and **Model Written Css** to keep to the Launcher's own glass.

---

## ✅ Before you start

- **Open WebUI v0.13.4 or later**, with the **Theme Designer Pro event function v1.17.0 or later** installed and turned on, and **v1.18.0 or later** to apply an animation the chat model writes.
- **For the skill:** **Function Calling** on **Default** or **Native** in the model's **Advanced Params**, so it can read the skill's files. See [Skills](../skills/README.md).
- **For users:** the event function's **Allow Personal Themes** valve, which is on by default. With it off, **Apply** says that personal themes are turned off. Admins can still change the instance theme.
- **For everyone who uses it:** **Settings > Preferences > iframe Sandbox Allow Same Origin** turned on, in their own settings (**Settings > Interface** before Open WebUI 0.14.0). Open WebUI shows a Tool's output in a sandboxed frame. Without this setting, that frame has no origin of its own, so it can't sign in to the designer: the card still previews the theme, but **Apply** stays off and the card names the setting. With it on, HTML that tools and models show in your chats runs with your Open WebUI page's access, so turn it on only on an instance whose tools you trust.
- **Animated backgrounds:** the server reaches `raw.githubusercontent.com` once an hour at most to read the catalog, through the proxy in its `https_proxy` variable if there is one. Without internet access, a theme has only the animation the model writes for it, or none. The **Canvas Catalog Url** valve points it at your own copy.
- **Tool Sandbox off.** Open WebUI can run Tools apart from the server, in a [sandbox](https://docs.openwebui.com/reference/plugins/tools/#writing-tools-for-the-tool-sandbox) that is off by default. The Launcher can't run there: it signs its **Apply** link with the server's secret key, which the sandbox keeps away from Tools.
- **A model that calls tools.** The Launcher works with every **Function Calling** setting: **Default**, **Native** and **Legacy**.

---

## 📦 Install

1. Go to **Workspace** > **Tools** > **Create**.
2. Copy the contents of [`theme_designer_pro_launcher.py`](theme_designer_pro_launcher.py), or the code on the Launcher's [community page](https://openwebui.com/posts/467b9ac8-731b-4d60-bafe-9fb4e2dfda35), paste it in, and save.
3. **Share it with your users.** A Tool an admin creates is private until you give users or groups access to it in the Tool's access settings. Give them read access: it's all they need. Write access also lets someone change the Launcher's valves, so keep it to people you trust with your server.
4. Turn it on for a chat under **Tools** in the message box's **+** menu. To have it on by default, add it to a model under **Workspace** > **Models** > the model > **Tools**.

The Launcher's **Designer Url** valve must match the event function's **Designer Url** valve. Both default to `/api/v1/theme-designer`, and both correct a path in the same way, so `/themes` becomes `/api/v1/themes`.

---

## 🔒 Why a chat can't change your theme on its own

A theme from a chat changes nothing until you press **Apply** on its card. **Apply** opens the designer out of sight with a link the Launcher signed, hands it the theme, and the designer applies and saves it the way an import would. The designer applies it only when all of these hold:

- The link's signature checks out. The Launcher signs it with Open WebUI's `WEBUI_SECRET_KEY`.
- The theme has exactly the SHA-256 the Launcher signed, so a changed theme is refused, an animation the model wrote included.
- The person applying it is the person it was built for.
- It's within 30 days of the chat building it.
- It lands where it was meant to, so a personal theme can't change the instance theme.

**Undo** works in the browser tab that applied the theme, until you close it. After that, pick your earlier theme from your Theme Gallery in the designer. When the designer couldn't read the saved theme Undo would go back to, Undo refuses and says so, and you pick your earlier theme from the gallery the same way.

---

## ⚙️ Valves

| Valve | Default | What it does |
|---|---|---|
| **Designer Url** | `/api/v1/theme-designer` | Where the event function serves the designer. Must match the event function's own **Designer Url** valve. |
| **Background Animations** | on | Lets a theme from a chat have an animated background from the catalog. Off, a theme's only animation is one the model writes (see the next valve). |
| **Model Written Animations** | on | Lets the chat model write a new animation when the catalog has nothing that fits. It runs isolated (see above). Off, animations come from the catalog only. |
| **Model Written Css** | on | Lets the chat model add its own CSS. It can't load anything: no `@import`, and `url()`, `image-set()` and `src()` only with quoted `data:` URLs such as `url("data:…")`, however they're escaped, and no comment or string left open. |
| **Canvas Catalog Url** | this repository's `bundles/canvas-fx-all.json` | The Canvas FX bundle the animated backgrounds come from. Besides these, only animations the model wrote run, while **Model Written Animations** is on. Animations from a bundle at any other address run isolated too, which needs Theme Designer Pro 1.18.0. |
| **Iframe Height** | `800` | Height of the designer, in pixels, when a chat opens it. |
| **Iframe Scale** | `1.0` | Size of the designer inside the chat. Lower values, such as `0.8`, show more of it at a smaller size. From `0.1` to `4`; `0` counts as `1.0`. |

---

## 🛠️ Troubleshooting

- **The card says to turn on iframe Sandbox Allow Same Origin.** Turn it on in **Settings > Preferences** (**Settings > Interface** before Open WebUI 0.14.0), then reload. See [Before you start](#-before-you-start) for what the setting allows.
- **Apply says personal themes are turned off.** Your admin needs to turn on the event function's **Allow Personal Themes** valve.
- **The theme has no animation although you asked for one.** The server couldn't reach the catalog, an admin turned **Background Animations** off, or nothing in the catalog fit. The chat model is told which, and can try another description.
- **The card says "The animation stopped with an error".** The animation the model wrote threw. Ask the model to fix it; it can read the message on the card if you paste it.
- **Apply asks you to update Theme Designer Pro.** The theme has an animation the model wrote, which needs the event function's 1.18.0 to run isolated.
- **The model answers in words but no card shows.** The Launcher isn't on for this chat, or the model didn't call it. Turn the Tool on from the message box, or, if the model's **Function Calling** is **Legacy**, set it to **Native** in its **Advanced Params**.

---

## 📝 What's New in 2.2.0

Security fixes, please update.

- **The card can be read in dark mode again.** On Open WebUI 0.14.1 and later it was white, with a white name and a white **Preview** button.
- **The card shows the colors the theme gets.** For a theme with a lightness of 21 to 30, the preview was lighter than what **Apply** then gave you. The preview of Light had a gray page where Open WebUI's is white, and animations in it were told that gray.
- **The animation of a theme for everyone runs in the app only, not on the sign-in page.** The designer starts new themes that way too, because a hostile script on the sign-in page could read a password. To show it there too, open the designer's **Canvas FX** tab and set **Shows on** to **App + sign-in**, or to **Sign-in only**. Themes you applied before stay as they are.
- **Animations from your own catalog run isolated**, like those a model writes. One that needs the page no longer works, and applying them needs Theme Designer Pro 1.18.0. Nothing changes for the default catalog.
- **The catalog comes through the server's proxy.** On a server that reaches the internet only through one (`https_proxy`), themes from a chat had no animation from the catalog. If your **Canvas Catalog Url** is on your own network, list its host in `no_proxy`.
- **A theme for OLED or Her alone goes to a mode that people see.** Open WebUI has neither any more, so such a theme changed nothing. "OLED" now makes a black Dark mode, and "Her" goes to Light. On an older Open WebUI that has the two, they work as before.
- **The Launcher finds the designer at a custom path.** With `/themes` in both **Designer Url** valves, the event function serves `/api/v1/themes`, and the Launcher opened `/themes`.
- **Models get a description of each parameter** where Open WebUI looks for it. Until now they had to find it in one long text.
- **The same theme for Dark and then for Light** no longer shows **Applied** on the second card before you press **Apply**.
- **Smaller fixes:** the card names the right place for **iframe Sandbox Allow Same Origin**, which is Settings > Preferences since Open WebUI 0.14.0, and the frame with that note is as tall as the note, also with large text. A theme says which Open WebUI it was made for, where the field held a version of Theme Designer Pro. An **Iframe Scale** of 0 no longer ends in an error. Open WebUI shows the Launcher's whole description.

## 📝 What's New in 2.1.3

Security fixes, please update.

## 📝 What's New in 2.1.2

- **Custom CSS from the chat model is checked the way a browser reads it.** Escaped characters, comments and `image-set()` could hide an address the browser would fetch. The check now decodes them first, and refuses CSS that leaves a comment or string unclosed.

## 📝 What's New in 2.1.1

- **An animation the model writes has to keep the template's shape.** A real model wrote one that put a second message handler inside its first, so it never drew and threw an error on the card. The Launcher now also refuses a script without the `/** Title / Description */` header block, with fewer than four settings above its first function, that sets its message handler more than once, or that never gets a drawing context, and tells the model to start from the skill's `templates/animation.js`. Every animation a model writes now has settings the designer shows as sliders.

## 📝 What's New in 2.1.0

- **The chat model can write a new animation.** `create_theme` takes `animation_code`, a whole Canvas FX script, for a background the catalog doesn't have. The Launcher checks it against the house standard and sends problems back to the model; Theme Designer Pro 1.18.0 runs it isolated, and the card shows it as "(new)" with **View code**.
- **More of the theme is the model's to design:** `custom_css` (checked so it can't load anything), `accent2` and `accent3`, and `gradient_colors` for a gradient of its own.
- **The [theme-designer-pro skill](../skills/)** teaches a model to use all of it well.
- **The card's preview runs every animation isolated**, catalog ones included.
- Two new valves: **Model Written Animations** and **Model Written Css**.

## 📝 What's New in 2.0.0

- **A theme card instead of the designer.** Asking for a theme shows a card with a live preview, **Apply**, **Preview** and **Undo**, and your chat changes in place. The designer opens in a chat only when you ask for it.
- **Whole themes.** `create_theme`, which replaces `apply_theme`, builds a palette and accent, an animated background from the Canvas FX catalog, frosted glass panels, and a gradient when there's no animation, for all four modes or just one.
- **Kept in your gallery.** An applied theme is added to your Theme Gallery, so you can go back to it after trying another.
- Needs the Theme Designer Pro event function **v1.17.0** or later.

## 📝 What's New in 1.1.0

- **Describe a theme in a chat.** The new `apply_theme` turns a description into a theme and opens the designer with it applied, as the legacy Tool's AI Color Consultant did.
- **Users can use it, not only admins.** Users open and change their own personal theme. Admins open the instance theme, or their own with _"my theme"_.
- **The designer shows once per reply.** Earlier versions could show it twice.
- **A plain note instead of an error** when **iframe Sandbox Allow Same Origin** is off.

---

## License

[MIT](../LICENSE) © [@G30](https://openwebui.com/u/g30)
