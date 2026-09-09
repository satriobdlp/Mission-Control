fetch('http://localhost:3000/api/settings', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ agentsConfig: { alex: { provider: 'gemini', model: 'claude-opus-4-6-thinking' } } })
}).then(res => res.json()).then(console.log).catch(console.error);
