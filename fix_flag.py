import re

with open('src/pages/api/execute.ts', 'r') as f:
    content = f.read()

content = content.replace("args.push('--session', `${sessionId}-${agentName.toLowerCase()}`);", "args.push('--conversation', `${sessionId}-${agentName.toLowerCase()}`);")

with open('src/pages/api/execute.ts', 'w') as f:
    f.write(content)
