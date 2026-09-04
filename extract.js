const fs = require('fs');
const content = fs.readFileSync('src/pages/index.tsx', 'utf8');
const start = content.indexOf('const TeamView =');
const end = content.indexOf('// -- END NEW TEAM VIEW COMPONENTS --'); // wait, I don't know the end marker.
const end2 = content.indexOf('export default function MissionControl()');
console.log(content.substring(start, end2));
