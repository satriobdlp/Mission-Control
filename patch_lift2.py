import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

old_mc_start = "  const [officeAgents, setOfficeAgents] = useState<Agent[]>(getInitialAgents().map((a: any) => ({ ...a, avatar: <AgentAvatar type=\"alex\" /> })));"
new_mc_start = """  const [officeAgents, setOfficeAgents] = useState<Agent[]>(getInitialAgents().map((a: any) => ({ ...a, avatar: <AgentAvatar type="alex" /> })));
  const [directTarget, setDirectTarget] = useState<string>('Leo');"""
content = content.replace(old_mc_start, new_mc_start)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
