fetch('http://localhost:3000/api/execute', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    command: `You are a strict routing evaluator. Does this message ask for a price quotation, cost, or pricing details specifically for 'Mission Control'? Respond ONLY with YES or NO. Message: "what do you know about mission control?"`,
    agentName: 'Leo',
    clearSession: true,
    systemPrompt: "You are a classifier. Respond ONLY with YES or NO."
  })
}).then(res => res.json()).then(data => console.log(data.output));
