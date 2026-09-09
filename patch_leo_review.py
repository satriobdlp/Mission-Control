with open('src/pages/api/execute.ts', 'r') as f:
    content = f.read()

old_rules = """CRITICAL ORCHESTRATOR RULES:
1. When you output <DELEGATE>, you MUST STOP WRITING immediately after your short response. Do NOT hallucinate that the task is finished. The agents take time to work!
2. The system will automatically wake you up and send you a SYSTEM message when your team finishes the task. Only then should you tell the user the task is complete."""

new_rules = """CRITICAL ORCHESTRATOR RULES:
1. When you output <DELEGATE>, you MUST STOP WRITING immediately after your short response. Do NOT hallucinate that the task is finished. The agents take time to work!
2. The system will automatically wake you up and send you a SYSTEM message when your team finishes the task.
3. When the system wakes you up and tells you a task is finished, you MUST output the exact text [REVIEW] in your response to automatically move the Kanban card to the Review column. Then tell the user it is done."""

content = content.replace(old_rules, new_rules)

with open('src/pages/api/execute.ts', 'w') as f:
    f.write(content)
