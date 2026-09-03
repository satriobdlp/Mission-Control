const fs = require('fs');
let content = fs.readFileSync('src/pages/api/execute.ts', 'utf8');

const newHandler = `  const { command, agentName = 'Leo' } = req.body;

  if (!command) {
    return res.status(400).json({ success: false, error: 'No command provided' });
  }

  try {
    let args: string[] = [];

    let systemPrompt = '';
    if (agentName === 'Leo') {
      systemPrompt = \`You are Leo, the Team Leader at the Agentic Office.
Your job is to orchestrate tasks by delegating them to your team.
Your team:
- Alex (Backend/Frontend Coder)
- Mia (UI/UX Designer)
- Sam (Product Manager)

When the user gives you a request, DO NOT do the work yourself. 
Instead, delegate the work by outputting XML tags like this:
<DELEGATE to="Alex">Set up the database schema</DELEGATE>
<DELEGATE to="Mia">Create the wireframes</DELEGATE>

You can delegate to multiple people at once. 
After delegating, write a short, friendly response to the user explaining who is doing what.\`;
    } else {
      systemPrompt = \`You are \${agentName}, a specialist at the Agentic Office. 
Do your best to fulfill the requested task concisely. Output your internal thought process, then provide the solution.\`;
    }
    
    // Pass the command to agy with the system prompt injected
    const fullPrompt = \`SYSTEM INSTRUCTION: \${systemPrompt}\\n\\nUSER PROMPT: \${command}\`;
    args = ['-p', fullPrompt, '--dangerously-skip-permissions', '--continue'];`;

content = content.replace(/const { command } = req\.body;[\s\S]*?args = \['-p', fullPrompt, '--dangerously-skip-permissions', '--continue'\];/, newHandler);
fs.writeFileSync('src/pages/api/execute.ts', content);
console.log('Updated execute.ts');
