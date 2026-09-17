import re

with open('src/pages/api/execute.ts', 'r') as f:
    content = f.read()

old_prompt = """        } else {
          systemPrompt = `You are ${agentName}, a specialist at the Agentic Office. 
Do your best to fulfill the requested task concisely. Output your internal thought process, then provide the solution.`;
        }"""

new_prompt = """        } else {
          systemPrompt = `You are ${agentName}, a specialist at the Agentic Office. 
Do your best to fulfill the requested task concisely and naturally. Do not output any internal thought processes or meta-commentary, just provide the final response directly.`;
        }"""

content = content.replace(old_prompt, new_prompt)

with open('src/pages/api/execute.ts', 'w') as f:
    f.write(content)
