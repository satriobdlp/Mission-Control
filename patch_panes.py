import re

with open('src/pages/index.tsx', 'r') as f:
    lines = f.readlines()

new_lines = []
skip = False
for i, line in enumerate(lines):
    if "{isChatExpanded ? (" in line and "<div className=\"flex-1 flex overflow-x-auto overflow-y-hidden bg-[#0c0a08]\">" in lines[i+1]:
        skip = True
        new_lines.append(line)
        new_lines.append(lines[i+1])
        
        replacement = """              {directTarget === 'Leo' ? (
                <>
                  <AgentPane agentName="Leo (Team Leader)" messages={messages.filter((m: any) => (m.sender === 'User' || m.sender === 'user') && (!m.recipient || m.recipient.toLowerCase() === 'leo') || m.sender === 'Leo' || m.sender === 'leo' || m.sender === 'System')} />
                  <AgentPane agentName="Alex (Coder)" messages={messages.filter((m: any) => m.recipient === 'alex' || m.sender === 'alex')} />
                  <AgentPane agentName="Mia (Designer)" messages={messages.filter((m: any) => m.recipient === 'mia' || m.sender === 'mia')} />
                  <AgentPane agentName="Sam (Product)" messages={messages.filter((m: any) => m.recipient === 'sam' || m.sender === 'sam')} />
                </>
              ) : (
                <>
                  <AgentPane agentName="Ava (Comms Leader)" messages={messages.filter((m: any) => (m.sender === 'User' || m.sender === 'user') && (!m.recipient || m.recipient.toLowerCase() === 'ava') || m.sender === 'Ava' || m.sender === 'ava' || m.sender === 'System')} />
                  <AgentPane agentName="Kai (Support)" messages={messages.filter((m: any) => m.recipient === 'kai' || m.sender === 'kai')} />
                  <AgentPane agentName="Nora (Social Media)" messages={messages.filter((m: any) => m.recipient === 'nora' || m.sender === 'nora')} />
                </>
              )}
"""
        new_lines.append(replacement)
        continue
    
    if skip and ") : (" in line:
        skip = False
        new_lines.append(line)
        continue
        
    if not skip:
        new_lines.append(line)

with open('src/pages/index.tsx', 'w') as f:
    f.writelines(new_lines)
