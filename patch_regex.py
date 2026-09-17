import re

with open('src/pages/api/execute.ts', 'r') as f:
    content = f.read()

content = re.sub(
    r'Output your internal thought process, then provide the solution\.',
    r'Do not output any internal thought processes or meta-commentary, just provide the final response directly.',
    content
)

with open('src/pages/api/execute.ts', 'w') as f:
    f.write(content)
