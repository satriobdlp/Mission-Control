with open('src/pages/api/execute.ts', 'r') as f:
    content = f.read()

# Replace the args pushing block
old_args = """    if (chatOnly || agentName === 'Leo') {
      // SECURITY FIX: Strip all tools for WhatsApp agents.
      // ARCHITECTURE FIX: Strip all tools from Leo so he is physically forced to delegate instead of coding it himself.
      args.push('--slim');
    } else {
      // Internal Office specialist agents (Alex, Mia, Sam) can run tools autonomously
      args.push('--dangerously-skip-permissions');
    }"""

# New args: just don't pass --slim. If we want no tools, we could just not pass --dangerously-skip-permissions, 
# which means if Leo tries to run a tool, the non-interactive CLI will reject it since it can't ask for permission.
new_args = """    if (!chatOnly && agentName !== 'Leo') {
      // Internal Office specialist agents (Alex, Mia, Sam) can run tools autonomously
      args.push('--dangerously-skip-permissions');
    }"""

content = content.replace(old_args, new_args)

with open('src/pages/api/execute.ts', 'w') as f:
    f.write(content)
