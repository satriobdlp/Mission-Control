import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

old_leo_pane = """               <AgentPane agentName="Leo (Team Leader)" messages={messages.filter((m: any) => m.sender === 'User' || m.sender === 'user' || m.sender === 'Leo' || m.sender === 'leo' || m.sender === 'System')} />"""

new_leo_pane = """               <AgentPane agentName="Leo (Team Leader)" messages={messages.filter((m: any) => (m.sender === 'User' || m.sender === 'user') && (!m.recipient || m.recipient.toLowerCase() === 'leo') || m.sender === 'Leo' || m.sender === 'leo' || m.sender === 'System')} />"""

content = content.replace(old_leo_pane, new_leo_pane)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
