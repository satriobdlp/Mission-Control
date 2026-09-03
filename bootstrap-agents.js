const { teamConfig } = require('./src/config/teamConfig');
const fs = require('fs');
const path = require('path');

Object.values(teamConfig).forEach(member => {
  const dir = path.join(__dirname, 'agents', member.id.toLowerCase());
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  
  if (member.skillset) {
    fs.writeFileSync(path.join(dir, 'AGENTS.md'), member.skillset, 'utf-8');
  }
  if (member.personality) {
    fs.writeFileSync(path.join(dir, 'SOUL.md'), member.personality, 'utf-8');
  }
});
console.log('Bootstrapped agent files.');
