const fs = require('fs');
const content = fs.readFileSync('src/pages/index.tsx', 'utf8');
const match = content.match(/const TeamView =[\s\S]*?const OfficeView/);
console.log(match ? match[0].substring(0, 2000) : 'Not found');
