const fs = require('fs');
let code = fs.readFileSync('src/pages/index.tsx', 'utf8');

const TERM_BG = '#0c0a08';
const TERM_PANEL = '#100e0a';
const TERM_SURFACE = '#181410';
const TERM_BORDER = '#2c2618';
const TERM_TEXT = '#c4b894';
const TERM_TEXT_BRIGHT = '#e0d8c4';
const TERM_ACCENT = '#e8b040';

code = code.replace(/bg-\[#09090b\]/g, `bg-[${TERM_BG}]`);
code = code.replace(/bg-zinc-950/g, `bg-[${TERM_PANEL}]`);
code = code.replace(/bg-\[#161616\]/g, `bg-[${TERM_SURFACE}]`);
code = code.replace(/border-zinc-800/g, `border-[${TERM_BORDER}]`);
code = code.replace(/border-white\/5/g, `border-[${TERM_BORDER}]`);
code = code.replace(/border-white\/10/g, `border-[${TERM_BORDER}]`);
code = code.replace(/text-zinc-400/g, `text-[${TERM_TEXT}]`);
code = code.replace(/text-zinc-500/g, `text-[${TERM_TEXT}]`);
code = code.replace(/text-zinc-300/g, `text-[${TERM_TEXT_BRIGHT}]`);
code = code.replace(/text-zinc-200/g, `text-[${TERM_TEXT_BRIGHT}]`);
code = code.replace(/text-zinc-100/g, `text-[${TERM_TEXT_BRIGHT}]`);
code = code.replace(/text-white/g, `text-[${TERM_TEXT_BRIGHT}]`);
code = code.replace(/hover:bg-zinc-800/g, `hover:bg-[${TERM_SURFACE}]`);
code = code.replace(/bg-zinc-800/g, `bg-[${TERM_SURFACE}]`);
code = code.replace(/bg-zinc-900/g, `bg-[${TERM_SURFACE}]`);
code = code.replace(/fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'/g, `fontFamily: 'monospace'`);

fs.writeFileSync('src/pages/index.tsx', code);
console.log("Done");
