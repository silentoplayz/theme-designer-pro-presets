# Start here

Theme Designer Pro is one file that you add to Open WebUI. It needs Open WebUI 0.14.0 or later, and an admin account to install it. This page takes you from there to your first theme.

## 1. Install it

1. Copy [the code of the event function](../../event-function/theme_designer_pro_event.py).
2. In Open WebUI, open **Settings** and choose **Functions**. Click **+** (**Create**), and paste the code over all of the starter code.
3. Click **Save & Create** and confirm the warning about running code.
4. Turn the function on in the **Functions** list. New functions start off.

Now open **Settings** again. In the Admin section, after **Interface**, there is a new **Themes** tab: that's the designer.

> [!NOTE]
> Is Open WebUI behind nginx, Cloudflare or another proxy? Look at [what to check there](../../event-function/README.md#-installation), so that large themes save and changes show at once.

## 2. Put on a finished theme

1. In the designer's **Themes** tab, look through **Community Themes** and install one. It lands in your gallery, in the same tab: pick it there to put it on.
2. Or pick one in the [gallery](https://silentoplayz.github.io/theme-designer-pro-presets/gallery/), where each has a live preview, and choose **Install on my Open WebUI**. Your designer opens with the link filled in, and you press **Load URL**.

**Undo** brings back what you had before.

## 3. Make your own

Dark and Light are designed separately. Pick the mode with the **System**, **Dark** and **Light** switch, then go through the tabs in this order:

| Tab | What it does | A good start |
|---|---|---|
| **Core Palette** | Colors the whole interface from three sliders | Set the hue you like, and keep the chroma low |
| **Gradient** or **Canvas FX** | Puts a gradient or an animation behind the chat | Pick one from the gallery in the tab |
| **Surfaces** | Lets that background show through the sidebar and the menus | Try **Frosted** first |
| **Backgrounds** | Fades Open WebUI's background pictures into the theme | Leave it until you use a picture |
| **Style Overrides** | Your own CSS for the rest | Only when nothing else gets you there |

Changes save as you make them. When you like what you see, save it to your gallery with **Save as New Theme** (+) in the **Themes** tab, so that you can come back to it.

You can also design a theme [in the Studio](https://silentoplayz.github.io/theme-designer-pro-presets/studio/), before you install anything.

## 4. Decide who sees it

- **Everyone:** the theme an admin designs under **Settings > Themes** in the Admin section is the one that all users see.
- **Not yet:** switch from **Live** to **Draft** in the designer's footer, and your changes stay in that browser tab until you press **Publish**.
- **Only you:** every user also has a **Themes** tab among their own settings. A theme made there is seen by nobody else. An admin can turn this off with the **Allow Personal Themes** valve.
- **The sign-in page:** each part of a theme has a **Shows on** setting, which says whether it's on the sign-in page too.

## If something looks wrong

| What you see | What to do |
|---|---|
| Other people don't see your theme | Look whether the designer is still in **Draft**. People with a personal theme see their own |
| They see it only after a reload | Your proxy holds back the live updates: [what to set](../../event-function/README.md#-installation) |
| There is no **Themes** tab | Turn the function on, then reload the page. The one in the Admin section is for admins only |
| The theme is gone after an update of the container | Keep Open WebUI's data folder on a volume: [how](../../event-function/README.md#-troubleshooting--faq) |
| An animation stutters | Pick a calmer one, or switch **Canvas FX** off for that mode |

The [full list of questions](../../event-function/README.md#-troubleshooting--faq) has many more. If yours isn't there, ask in the [discussions](https://github.com/silentoplayz/theme-designer-pro-presets/discussions).

## Where to go next

- [Everything the designer does](../../event-function/README.md), with all of its settings
- [Asking a chat for a theme](../../launcher/README.md) with the Launcher Tool
- [Writing an animation](../../canvas-fx/README.md)
- [Sharing a theme in the gallery](../../CONTRIBUTING.md)
