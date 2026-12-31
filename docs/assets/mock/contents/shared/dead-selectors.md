---
title: Which of my selectors still hit something
by: Jonas Weber
days: 25
access: You, group Theme editors
---
## Jonas Weber
After an update I want to know which of my custom CSS rules are dead. By hand that takes an hour.

## Preview Model
Let the page count. Open a chat, press `F12`, go to the **Console** and paste your selectors into this:

```javascript
const selectors = [
  '#sidebar',
  '#message-input-container',
  '.markdown-prose a',
  '#sidebar-chat-item.selected',
];
console.table(selectors.map((selector) => ({ selector, found: document.querySelectorAll(selector).length })));
```

A 0 is a suspect, not a verdict. Menus and dialogs are only in the page while they're open, and `.markdown-prose a` needs a chat with a link in it.

## Jonas Weber
Three of forty. One was a dialog, so two are really dead.

## Preview Model
Good result for one update. What did the two have in common?

## Jonas Weber
Both were `rounded-something`. I know, I know.
