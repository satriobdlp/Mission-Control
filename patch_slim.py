import re

with open('src/pages/api/execute.ts', 'r') as f:
    content = f.read()

content = content.replace(
    """    if (!clearSession) {
      args.push('--continue');
    }""",
    """    if (!clearSession) {
      args.push('--continue');
    }
    
    // Bypass Antigravity core identity to allow SOUL.md personas to work
    args.push('--slim');"""
)

with open('src/pages/api/execute.ts', 'w') as f:
    f.write(content)
