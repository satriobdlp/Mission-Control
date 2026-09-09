import re

with open('src/pages/api/execute.ts', 'r') as f:
    content = f.read()

old_regex_block = """    // Automatically detect Windows absolute paths in the user command and grant the agent access to them
    const pathRegex = /[a-zA-Z]:\\\\[a-zA-Z0-9\\s\\-_]+/g;
    const matches = command.match(pathRegex);
    if (matches) {
      matches.forEach((p: string) => {
        args.push('--add-dir', p.trim());
      });
    }"""

new_regex_block = """    // SECURITY LOCKDOWN: Only allow local UI agents to request external directory access. 
    // Untrusted external agents (like Ava handling WhatsApp) are strictly jailed to the workspace.
    if (agentName !== 'Ava') {
      const pathRegex = /[a-zA-Z]:\\\\[a-zA-Z0-9\\s\\-_]+/g;
      const matches = command.match(pathRegex);
      if (matches) {
        matches.forEach((p: string) => {
          // Strictly prevent access to root C:\\ or Windows directory
          const normalizedPath = p.trim().toLowerCase();
          if (normalizedPath.length > 3 && !normalizedPath.startsWith('c:\\\\windows')) {
            args.push('--add-dir', p.trim());
          }
        });
      }
    }"""

content = content.replace(old_regex_block, new_regex_block)

with open('src/pages/api/execute.ts', 'w') as f:
    f.write(content)
