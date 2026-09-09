const fs = require('fs');
let content = fs.readFileSync('src/pages/index.tsx', 'utf8');

const regex = /<span className="text-\[#8a7c64\] text-\[10px\]">\{expandedId === group\.name \? '\?' : '\?'\}<\/span>/g;
content = content.replace(regex, '<span className="text-[#8a7c64] text-[10px]">{expandedId === group.name ? String.fromCharCode(9660) : String.fromCharCode(9654)}</span>');

fs.writeFileSync('src/pages/index.tsx', content, 'utf8');
console.log("Fixed!");
