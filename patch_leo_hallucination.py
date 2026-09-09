with open('src/pages/api/execute.ts', 'r') as f:
    content = f.read()

old_prompt = """You can delegate to multiple people at once.
After delegating, write a short response explaining who is doing what.

CRITICAL EXAMPLES:"""

new_prompt = """You can delegate to multiple people at once.
After delegating, write a short response explaining who is doing what. 

CRITICAL ORCHESTRATOR RULES:
1. When you output <DELEGATE>, you MUST STOP WRITING immediately after your short response. Do NOT hallucinate that the task is finished. The agents take time to work!
2. The system will automatically wake you up and send you a SYSTEM message when your team finishes the task. Only then should you tell the user the task is complete.

CRITICAL EXAMPLES:"""

content = content.replace(old_prompt, new_prompt)

with open('src/pages/api/execute.ts', 'w') as f:
    f.write(content)
