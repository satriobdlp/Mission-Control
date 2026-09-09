import re

with open('src/lib/agentExecutor.ts', 'r') as f:
    content = f.read()

# At the end of executeAgentCommand, if it's a sub-agent, trigger Leo to report back
insert_point = """      setTimeout(() => {
        setAgents((prev: any) => prev.map((a: any) => a.name === agentName ? { ...a, status: 'wandering', currentMessage: undefined } : a));
      }, 3000);"""

new_code = """      setTimeout(() => {
        setAgents((prev: any) => prev.map((a: any) => a.name === agentName ? { ...a, status: 'wandering', currentMessage: undefined } : a));
      }, 3000);
      
      // ORCHESTRATOR WORKFLOW: If a sub-agent finishes, automatically wake Leo up to review and inform the user.
      if (isSubAgent && taskId) {
        const systemPromptToLeo = `SYSTEM: The agent ${agentName} has just finished working on ticket MC-${taskId.slice(-4)}. Their output was: "${cleanResult}". Please go to your desk, move the ticket to review, and inform the user that it is done.`;
        // Delay slightly so the UI breathes
        setTimeout(() => {
          executeAgentCommand('Leo', systemPromptToLeo, setMessages, setAgents, agents, sessionId, setTasks, taskId, false, addNotification, false, onLiveActivity, agentProfiles);
        }, 1500);
      }"""

content = content.replace(insert_point, new_code)

with open('src/lib/agentExecutor.ts', 'w') as f:
    f.write(content)
