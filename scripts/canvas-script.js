/**
 * What a Canvas FX script's source says about it
 *
 * Needs no package: build-catalog.js runs in a GitHub job that installs none.
 */

// Comments removed, as the engine removes them before it checks for `document`
function stripJsComments(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1');
}

// Whether a script takes the theme's colors. One that hears of the theme and
// keeps its own, or only asks if it is dark, doesn't. The designer's badge goes
// by the same (scriptTraits in the event function).
function followsTheme(source) {
  const code = stripJsComments(source);
  return /(?:case|===)\s*['"]theme['"]/.test(code)
    && /\.(?:colors|rgb|ramp|hue)\b|\{[^{}]*\b(?:colors|rgb|ramp|hue)\b[^{}]*\}\s*=/.test(code);
}

// Whether it is told what the AI is doing. The engine and the designer's badge go by the same
const reactsToAI = (source) => /['"`]activity['"`]/.test(stripJsComments(source));

module.exports = { stripJsComments, followsTheme, reactsToAI };
