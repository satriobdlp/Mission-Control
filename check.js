const fs = require('fs');
let content = fs.readFileSync('src/pages/index.tsx', 'utf8');
const idx = content.indexOf('<div className="flex-1 flex gap-6 h-[calc(100vh-4rem)]">');
const sub = content.substring(0, idx);
const lastFunc = sub.lastIndexOf('function');
const lastConst = sub.lastIndexOf('const');
console.log(sub.substring(Math.max(lastFunc, lastConst), idx));
