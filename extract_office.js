const fs = require('fs');
const content = fs.readFileSync('src/pages/index.tsx', 'utf8');
const startIndex = content.indexOf('const OfficeView =');
const endIndex = content.indexOf('const MissionControl');
fs.writeFileSync('officeview.txt', content.substring(startIndex, endIndex), 'utf8');
console.log('Dumped to officeview.txt');
