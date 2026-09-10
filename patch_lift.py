import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

# 1. Lift directTarget to MissionControl
old_mc_start = "    const [officeAgents, setOfficeAgents] = useState<Agent[]>(getInitialAgents().map((a: any) => ({ ...a, avatar: <AgentAvatar type=\"alex\" /> })));"
new_mc_start = """    const [officeAgents, setOfficeAgents] = useState<Agent[]>(getInitialAgents().map((a: any) => ({ ...a, avatar: <AgentAvatar type="alex" /> })));
    const [directTarget, setDirectTarget] = useState<string>('Leo');"""
content = content.replace(old_mc_start, new_mc_start)

# 2. Add directTarget to AgentChatInterface props
old_aci_props = "    agentProfiles: Record<string, TeamMember>;"
new_aci_props = "    agentProfiles: Record<string, TeamMember>;\n    directTarget: string;\n    setDirectTarget: (target: string) => void;"
content = content.replace(old_aci_props, new_aci_props)

# 3. Remove directTarget from AgentChatInterface state
old_aci_state = "  const [directTarget, setDirectTarget] = useState<string>('Leo');"
new_aci_state = "  // directTarget lifted to parent"
content = content.replace(old_aci_state, new_aci_state)

# 4. Update MissionControl render of AgentChatInterface
old_aci_render = "            sessionId={sessionId}\n            setSessionId={setSessionId}\n            setTasks={setTasks}\n            tasks={tasks}\n            addNotification={addNotification}\n            addLiveActivity={addLiveActivity}\n            agentProfiles={agentProfiles}\n          />"
new_aci_render = "            sessionId={sessionId}\n            setSessionId={setSessionId}\n            setTasks={setTasks}\n            tasks={tasks}\n            addNotification={addNotification}\n            addLiveActivity={addLiveActivity}\n            agentProfiles={agentProfiles}\n            directTarget={directTarget}\n            setDirectTarget={setDirectTarget}\n          />"
content = content.replace(old_aci_render, new_aci_render)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
