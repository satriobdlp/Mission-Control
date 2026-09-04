const fs = require('fs');
const content = fs.readFileSync('src/pages/index.tsx', 'utf8');
const startIndex = content.indexOf('const OfficeView =');
fs.writeFileSync('officeview3.txt', content.substring(startIndex), 'utf8');
