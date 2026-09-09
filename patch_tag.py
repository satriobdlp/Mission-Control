import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

old_assign_def = """  const assignTaskToAgent = (agentName: string, taskText: string) => {
    const initials = agentName ? agentName.substring(0, 2).toUpperCase() : 'XX';
    
    const isTask = isTaskRequest(taskText);
    
    // Always append the user's message to the chat
    setMessages(prev => [...prev, { sender: 'User', text: taskText, recipient: agentName, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);"""

new_assign_def = """  const assignTaskToAgent = (agentName: string, taskText: string, originalText: string) => {
    const initials = agentName ? agentName.substring(0, 2).toUpperCase() : 'XX';
    
    const isTask = isTaskRequest(taskText);
    
    // Always append the user's message to the chat
    setMessages(prev => [...prev, { sender: 'User', text: originalText, recipient: agentName, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);"""

content = content.replace(old_assign_def, new_assign_def)

old_assign_call = """    if (targetAgent && taskText) {
      assignTaskToAgent(targetAgent, taskText);
    }"""

new_assign_call = """    if (targetAgent && taskText) {
      assignTaskToAgent(targetAgent, taskText, inputText);
    }"""

content = content.replace(old_assign_call, new_assign_call)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
