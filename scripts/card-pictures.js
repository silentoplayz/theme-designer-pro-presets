/**
 * The pictures on the gallery's theme cards: where they are, and what they are called
 *
 * render-cards.js takes them, build-catalog.js lists them.
 */

const crypto = require('crypto');
const path = require('path');

const CARDS = path.resolve(__dirname, '..', 'docs', 'cards');
const MODES = ['dark', 'light'];

/** A theme's pictures by mode, each named after what is in the mode, so a changed theme needs a new one */
function cardsOf(file, theme) {
  const stem = file.replace(/\.json$/, '');
  return Object.fromEntries(MODES.filter((mode) => theme[mode]).map((mode) => {
    const hash = crypto.createHash('sha256').update(JSON.stringify(theme[mode])).digest('hex').slice(0, 8);
    return [mode, `${stem}-${mode}-${hash}.webp`];
  }));
}

module.exports = { CARDS, cardsOf };
