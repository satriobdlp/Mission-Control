const fs = require('fs');
let content = fs.readFileSync('src/pages/index.tsx', 'utf8');

// Also fix the type error for `a: any`
content = content.replace("getInitialAgents().map(a =>", "getInitialAgents().map((a: any) =>");

content = "import { getInitialAgents } from '../config/teamConfig';\n" + content;

fs.writeFileSync('src/pages/index.tsx', content);
console.log('Added import and fixed type');
