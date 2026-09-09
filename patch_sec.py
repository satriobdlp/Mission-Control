with open('src/pages/api/execute.ts', 'r') as f:
    content = f.read()

body_parsing_old = "  const { command, agentName = 'Leo', taskId, clearSession, systemPrompt: customPrompt } = req.body;"
body_parsing_new = "  const { command, agentName = 'Leo', taskId, clearSession, systemPrompt: customPrompt, chatOnly } = req.body;"

args_old = """    // Pass the command to agy with the system prompt injected
    const fullPrompt = `SYSTEM INSTRUCTION: ${systemPrompt}\\n\\nUSER PROMPT: ${command}`;
    args = ['-p', fullPrompt, '--dangerously-skip-permissions'];
    if (!clearSession) {
      args.push('--continue');
    }"""

args_new = """    // Pass the command to agy with the system prompt injected
    const fullPrompt = `SYSTEM INSTRUCTION: ${systemPrompt}\\n\\nUSER PROMPT: ${command}`;
    args = ['-p', fullPrompt];
    
    if (chatOnly) {
      // SECURITY FIX: Strip all tools (no file writing, no bash) for external WhatsApp agents
      args.push('--slim');
    } else {
      // Internal Office agents can run tools autonomously
      args.push('--dangerously-skip-permissions');
    }
    
    if (!clearSession) {
      args.push('--continue');
    }"""

content = content.replace(body_parsing_old, body_parsing_new)
content = content.replace(args_old, args_new)

with open('src/pages/api/execute.ts', 'w') as f:
    f.write(content)
