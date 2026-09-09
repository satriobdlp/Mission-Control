with open('src/pages/api/execute.ts', 'r') as f:
    content = f.read()

old_prompt = """When the user gives you a request, DO NOT do the work yourself. 
Instead, delegate the work by outputting XML tags like this:"""

new_prompt = """When the user gives you a request, YOU STRICTLY MUST NOT do the work yourself. You do not have permission to use terminal or file writing tools.
Instead, you MUST delegate the work by outputting XML tags like this:"""

content = content.replace(old_prompt, new_prompt)

with open('src/pages/api/execute.ts', 'w') as f:
    f.write(content)
