import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

# Make assignTaskToAgent async
insert_1 = "    const assignTaskToAgent = (agentName: string, taskText: string) => {"
new_1 = "    const assignTaskToAgent = async (agentName: string, taskText: string) => {"
content = content.replace(insert_1, new_1)

# Replace the synchronous isTaskRequest logic with a fetch to /api/triage
insert_2 = """      const initials = agentName ? agentName.substring(0, 2).toUpperCase() : 'XX';
      const isTask = isTaskRequest(taskText);"""

new_2 = """      const initials = agentName ? agentName.substring(0, 2).toUpperCase() : 'XX';
      
      let isTask = false;
      let suggestedAssignee = agentName;
      
      try {
        const triageRes = await fetch('/api/triage', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: taskText })
        });
        if (triageRes.ok) {
          const triageData = await triageRes.json();
          isTask = triageData.isTask;
          if (triageData.assignee && agentName === 'Leo') {
             // If user just talked to Leo, let the triage system hint at who should actually get the task visually
             suggestedAssignee = triageData.assignee;
          }
        }
      } catch (err) {
         console.error('Triage failed', err);
         isTask = taskText.length > 15; // fallback
      }
"""
content = content.replace(insert_2, new_2)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
