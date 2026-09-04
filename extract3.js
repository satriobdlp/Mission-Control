const fs = require('fs');
const content = fs.readFileSync('src/pages/index.tsx', 'utf8');
const match = content.match(/(const TeamView =[\s\S]*?)const OfficeView/);
fs.writeFileSync('teamview.txt', match[1], 'utf8');
