const fs = require('fs');
const content = fs.readFileSync('src/pages/index.tsx', 'utf8');

const startMarker = '  // Pixel art office layout renderer (from office_layout.html)';
const startIndex = content.indexOf(startMarker);

// Find the end of PixelOfficeCanvas (it ends with `  };` before `  return (` of OfficeView)
const officeViewReturn = '  return (\n    <div className="flex-1 flex gap-6 h-[calc(100vh-4rem)]">';
const endIndex = content.indexOf(officeViewReturn);

if (startIndex === -1 || endIndex === -1) {
  console.log("Could not find boundaries");
  process.exit(1);
}

// Extract the block (and remove the trailing whitespace)
const canvasBlock = content.substring(startIndex, endIndex).trim();

// Remove it from the original content
let newContent = content.substring(0, startIndex) + content.substring(endIndex);

// Find where to insert it: right before `const OfficeView = `
const officeViewStart = 'const OfficeView = ({ tasks, setTasks }: { tasks: Task[]; setTasks: (tasks: Task[]) => void }) => {';
newContent = newContent.replace(officeViewStart, canvasBlock + '\n\n' + officeViewStart);

fs.writeFileSync('src/pages/index.tsx', newContent);
console.log("Successfully extracted PixelOfficeCanvas");
