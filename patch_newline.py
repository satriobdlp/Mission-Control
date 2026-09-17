import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

bad_block = """        text: `Available sessions:
${availableSessions.map(s => `- ${s}`).join('
')}

Type /session <name> to switch.`, """

good_block = """        text: `Available sessions:\\n${availableSessions.map(s => `- ${s}`).join('\\n')}\\n\\nType /session <name> to switch.`, """

content = content.replace(bad_block, good_block)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
