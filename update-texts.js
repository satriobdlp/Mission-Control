const fs = require('fs');
let content = fs.readFileSync('src/pages/index.tsx', 'utf8');

// 1. Change Antigravity CLI to Agentic Office
content = content.replace('<span>Antigravity CLI</span>', '<span>Agentic Office</span>');

// 2. Change the welcome message
content = content.replace(
  "text: 'Welcome to OpenClaw Pixel Office. Type @AgentName to assign tasks.'",
  "text: 'Welcome to the Agentic Office. Submit your tasks here to have the team execute them.'"
);

fs.writeFileSync('src/pages/index.tsx', content);
console.log("Updated texts");
