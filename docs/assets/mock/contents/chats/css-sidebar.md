---
title: CSS that lasts through updates
folder: theme-work
days: 18
made: 40
---
## You
After every update some of my CSS stops working. What am I doing wrong?

## Preview Model
Probably nothing, except holding on to the wrong names. Open WebUI is built with small utility classes such as `.rounded-3xl`, and those move around with every version. IDs and the names of whole parts stay much longer:

| Part | Selector |
|---|---|
| Sidebar | `#sidebar` |
| The open chat in it | `#sidebar-chat-item.selected` |
| Message box | `#message-input-container` |
| Your messages | `.chat-user` |
| Replies | `.chat-assistant` |
| Text of a message | `.markdown-prose` |

## You
Can you rewrite this? `.dark .rounded-3xl { border-color: #2dd4bf }`

## Preview Model
I take it you mean the message box:

```css
#message-input-container {
  border-color: var(--tdp-accent);
}
```

Two more things got better with it. `var(--tdp-accent)` follows the theme when you change the palette, and with **Auto-Scope** on you don't need `.dark`, since the CSS counts for the mode you wrote it in.

## Next
- How do I keep code blocks readable over an effect?
- Which containers get transparency applied?
