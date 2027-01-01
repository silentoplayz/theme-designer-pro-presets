/**
 * The pictures on the gallery's cards for themes and animations: where they are, and what they are called
 *
 * render-cards.js takes them, build-catalog.js lists them.
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { fxCategoryOf } = require('./theme-categories');

const CARDS = path.resolve(__dirname, '..', 'docs', 'cards');
const MODES = ['dark', 'light'];

const hashOf = (text) => crypto.createHash('sha256').update(text).digest('hex').slice(0, 8);

/** A theme's pictures by mode, each named after what is in the mode, so a changed theme needs a new one */
function cardsOf(file, theme) {
  const stem = file.replace(/\.json$/, '');
  return Object.fromEntries(MODES.filter((mode) => theme[mode]).map((mode) => {
    return [mode, `${stem}-${mode}-${hashOf(JSON.stringify(theme[mode]))}.webp`];
  }));
}

/** The picture of an animation. A file of git's own line ends has the same one everywhere */
const fxCardOf = (file, source) => `fx-${file.replace(/\.js$/, '')}-${hashOf(source.replace(/\r\n/g, '\n'))}.webp`;

/** That picture among the files that are there. Its name ends in how much stronger the animation is drawn on it */
function fxCardIn(files, card) {
  const start = card.replace(/\.webp$/, '-x'), there = files.find((f) => f.startsWith(start));
  return there ? { card: there, strength: Number(there.slice(start.length).replace('.webp', '')) } : null;
}

/** Scenes fill the whole screen, so their cards show a larger window. A theme and its animation have the same name */
const sceneOf = (file) => file.replace(/(_webgl)?\.(js|json)$/, '');
const isWide = (file) => [sceneOf(file) + '.js', sceneOf(file) + '_webgl.js'].some((f) => fxCategoryOf(f) === 'Scenes');

/** The hue an animation that follows the theme has on its card: another one for each, and always the same.
 *  A scene has its theme's */
const fxHue = (file) => isWide(file) ? JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'themes', sceneOf(file) + '.json'), 'utf8')).dark.h : parseInt(crypto.createHash('sha256').update(file).digest('hex').slice(0, 6), 16) % 360;

/** Animations whose scene is arranged around the chat, so that their card needs its place in the middle */
const isAroundChat = (file) => /^ascii_(dragon|hallows_eve|murmuration|revelation|specter|starry_night|tree_of_life|wallpapers_.+)\.js$|^(living_sky|rose_window_webgl)\.js$/.test(file);

module.exports = { CARDS, cardsOf, fxCardOf, fxCardIn, fxHue, isAroundChat, isWide };
