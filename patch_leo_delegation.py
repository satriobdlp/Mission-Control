with open('src/pages/api/execute.ts', 'r') as f:
    content = f.read()

old_args = """    if (chatOnly) {
      // SECURITY FIX: Strip all tools (no file writing, no bash) for external WhatsApp agents
      args.push('--slim');
    } else {
      // Internal Office agents can run tools autonomously
      args.push('--dangerously-skip-permissions');
    }"""

new_args = """    if (chatOnly || agentName === 'Leo') {
      // SECURITY FIX: Strip all tools for WhatsApp agents.
      // ARCHITECTURE FIX: Strip all tools from Leo so he is physically forced to delegate instead of coding it himself.
      args.push('--slim');
    } else {
      // Internal Office specialist agents (Alex, Mia, Sam) can run tools autonomously
      args.push('--dangerously-skip-permissions');
    }"""

content = content.replace(old_args, new_args)

with open('src/pages/api/execute.ts', 'w') as f:
    f.write(content)
