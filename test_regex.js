const cleanResult = `<DELEGATE to="Mia">Change the hero section's background</DELEGATE>
Mia is on it, boss. I'll let you know when the background is updated.`;

const delegates = [];
const finalResult = cleanResult.replace(/<DELEGATE to="(.*?)">([\s\S]*?)<\/DELEGATE>/g, (match, to, task) => {
  delegates.push({ to, task: task.trim() });
  return `[Delegated to ${to}]`;
});

console.log("Delegates:", delegates);
console.log("Final:", finalResult);
