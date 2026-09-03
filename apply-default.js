const fs = require('fs');
let code = fs.readFileSync('src/pages/index.tsx', 'utf8');

const oldHandle = `    if (targetAgent && taskText) {
      assignTaskToAgent(targetAgent, taskText);
    }`;

const newHandle = `    if (!targetAgent) {
      targetAgent = 'Leo';
    }
    if (targetAgent && taskText) {
      assignTaskToAgent(targetAgent, taskText);
    }`;

code = code.replace(oldHandle, newHandle);

fs.writeFileSync('src/pages/index.tsx', code);
console.log("Done");
