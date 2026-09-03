const fs = require('fs');
let content = fs.readFileSync('src/pages/index.tsx', 'utf8');

const oldStorage = `    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setTasks(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }`;

const newStorage = `    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const migrated = parsed.map((t) => {
          if (t.assignee && t.assignee.length === 1) {
            const mapping = { 'L': 'LE', 'A': 'AL', 'M': 'MI', 'S': 'SA', 'H': 'HE', 'C': 'CO' };
            t.assignee = mapping[t.assignee.toUpperCase()] || t.assignee;
          }
          return t;
        });
        setTasks(migrated);
      } catch (e) {
        console.error(e);
      }`;

content = content.replace(oldStorage, newStorage);
fs.writeFileSync('src/pages/index.tsx', content);
console.log('Migrated storage logic');
