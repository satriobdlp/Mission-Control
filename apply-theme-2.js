const fs = require('fs');
let code = fs.readFileSync('src/pages/index.tsx', 'utf8');

const TERM_BG = '#0c0a08';
const TERM_PANEL = '#100e0a';
const TERM_SURFACE = '#181410';
const TERM_BORDER = '#2c2618';
const TERM_TEXT = '#c4b894';
const TERM_TEXT_BRIGHT = '#e0d8c4';
const TERM_ACCENT = '#e8b040';
const TERM_DIM = '#6a5c40';

code = code.replace(/bg-\[#4f46e5\] hover:bg-indigo-600/g, `bg-[${TERM_ACCENT}] hover:brightness-110`);
// Make sure button text on the accent color is dark
code = code.replace(/bg-\[\#e8b040\] hover:brightness-110 text-\[\#e0d8c4\]/g, `bg-[${TERM_ACCENT}] hover:brightness-110 text-[${TERM_BG}]`);

// Replace the column status colors to fit the Amber-Noir semantic colors:
code = code.replace(/bg-zinc-400/g, `bg-[${TERM_DIM}]`);
code = code.replace(/bg-blue-500/g, `bg-[#6498b8]`); // term_sem_blue
code = code.replace(/bg-orange-500/g, `bg-[#e8b040]`); // term_sem_yellow
code = code.replace(/bg-green-500/g, `bg-[#8aac5a]`); // term_sem_green
code = code.replace(/bg-red-500/g, `bg-[#c85a4a]`); // term_sem_red
code = code.replace(/bg-yellow-500/g, `bg-[#e8b040]`); 

// The 'In Progress' count number
code = code.replace(/text-indigo-400/g, `text-[#6498b8]`);
// The 'This week' count number
code = code.replace(/text-emerald-400/g, `text-[#8aac5a]`);
// The 'Completion' percent
code = code.replace(/text-purple-400/g, `text-[#a07cc0]`);

fs.writeFileSync('src/pages/index.tsx', code);
console.log("Done fine tuning");
