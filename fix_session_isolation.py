import re

with open('src/pages/api/execute.ts', 'r') as f:
    content = f.read()

# 1. Extract sessionId from req.body
old_extract = "  const { command, agentName = 'Leo', taskId, clearSession, systemPrompt: customPrompt, chatOnly } = req.body;"
new_extract = "  const { command, agentName = 'Leo', taskId, clearSession, systemPrompt: customPrompt, chatOnly, sessionId = 'default' } = req.body;"
content = content.replace(old_extract, new_extract)

# 2. Add --session flag
old_flags = """    if (!clearSession) {
      args.push('--continue');
    }

    return new Promise((resolve) => {"""

new_flags = """    if (!clearSession) {
      args.push('--continue');
    }
    
    // Isolate agent memories by appending their name to the session ID
    args.push('--session', `${sessionId}-${agentName.toLowerCase()}`);

    return new Promise((resolve) => {"""
content = content.replace(old_flags, new_flags)

with open('src/pages/api/execute.ts', 'w') as f:
    f.write(content)
