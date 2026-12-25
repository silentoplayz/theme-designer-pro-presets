/**
 * Custom CSS a chat model could write, for the check that the designer and the
 * Launcher each have (chatCssProblem and _check_css). They must agree, so both
 * end-to-end suites read this list. FETCH stands for an address elsewhere.
 */
const DATA = '"data:image/png;base64,iVBORw0KGgo="';
const LIVE = 'body{background-image:url(FETCH)!important}';

exports.refused = [
  // An image-set() holds only what can't stand for an address
  `body{--r:0.01x, "FETCH" 1x;background-image:image-set(${DATA} var(--r))}`,
  `body{background-image:image-set(${DATA} env(nothing, 0.01x, "FETCH" 1x))}`,
  `body{background-image:image-set(${DATA} if(else: 0.01x, "FETCH" 1x))}`,
  `@function --gradient(){result:"FETCH"} body{background-image:image-set(--gradient() 1x)}`,
  `body{background-image:image-set(${DATA} 1x`,
  `body{--c:blue;background-image:image-set(${DATA} 0.01x, linear-gradient(red, var(--c, {} body::before { (( } blue)) 0.02x, "FETCH" 1x)} b{--z:))}`,
  // Right behind url( nothing but spaces and the quote
  `a{color:url(/**/"data:)'"/*';}${LIVE}/**/`,
  `a{color:url(\\\n"data:)'"/*';}${LIVE}/**/`,
];

// Refused only because of what it is over two of a theme's modes
exports.refusedModes = [`body{background-image:image-set(${DATA} 0.01x`, ', "FETCH" 1x)}'];

// Fetch nothing, since the address is in a comment, and pages have to leave it there. For Dark, OLED and Her:
// the last two are next to each other in a page's stylesheet.
exports.commented = [
  `b{--y:"body::before{}"/*"}${LIVE}/**/`,
  'body{--x:"}"',
  ';body::before{}/*";background-image:url(FETCH)!important;/**/}',
];

exports.allowed = [
  `#sidebar{background:url( ${DATA} )}@font-face{font-family:X;src:url("data:font/woff2;base64,AAAA") format("woff2")}`,
  'body{background-image:radial-gradient(at 20% 30%, var(--tdp-accent) 0, transparent 50%), repeating-linear-gradient(45deg, #000 0 2px, #111 2px 4px), conic-gradient(red, blue)}',
  `body{background-image:image-set(/* small */ ${DATA} 1x, url(${DATA}) type("image/png") 2.5dppx, linear-gradient(red, var(--tdp-accent)) 3x)}`,
  '/* .old { color: red } */ body::before{content:"";position:fixed;inset:0;background:radial-gradient(circle, transparent, #000)} #sidebar{color:red}',
  '.app::after{content:"{"} @keyframes glow{to{opacity:1}} a::after{content:"one \\\ntwo"}',
];
