const fs = require('fs');

let content = fs.readFileSync('src/pages/index.tsx', 'utf8');

// The corrupted characters might actually literally be '?' in the file now if Set-Content overwrote them.
// Let's replace the whole td block to be safe.
const bad_td = "<td className=\"px-6 py-4 font-medium text-[#e0d8c4] flex items-center gap-2\">\n                        {expandedId === group.name ? '?' : '?'} {group.name}\n                      </td>";
const new_td = `<td className="px-6 py-4 font-medium text-[#e0d8c4] flex items-center gap-2">
                        <span className="text-[#8a7c64] text-[10px]">{expandedId === group.name ? '?' : '?'}</span> {group.name}
                      </td>`;

// Let's just use regex to replace whatever is between the td tags
content = content.replace(/<td className="px-6 py-4 font-medium text-\[#e0d8c4\] flex items-center gap-2">[\s\S]*?<\/td>/, new_td);

fs.writeFileSync('src/pages/index.tsx', content, 'utf8');
console.log('Fixed encoding issue!');
