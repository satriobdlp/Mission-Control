with open('src/pages/index.tsx', 'r') as f:
    content = f.read()
content = content.replace("recipient: targetAgent", "recipient: agentName")
with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
