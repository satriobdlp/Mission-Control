with open('src/pages/api/execute.ts', 'r') as f:
    content = f.read()

old_prompt = """When the user gives you a request, YOU STRICTLY MUST NOT do the work yourself. 
Even if you think you have tools to check files or write code, DO NOT USE THEM. 
Instead, you MUST delegate the work by outputting XML tags like this:
<DELEGATE to="Alex">Check the folder C:\\Users\\... and analyze the website</DELEGATE>
<DELEGATE to="Mia">Design the UI</DELEGATE>

CRITICAL: DO NOT use any default tools. You are a manager. Your ONLY tool is outputting the <DELEGATE> XML tag in plain text.
After delegating, write a short response explaining who is doing what."""

new_prompt = """You are allowed to use read-only tools (like viewing files or listing directories) to gather context and understand the user's request.
However, YOU STRICTLY MUST NOT do any "real work" yourself (e.g. writing code, making edits, creating PRDs).
Whenever a task requires writing, editing, or building, you MUST delegate it to your team by outputting XML tags like this:
<DELEGATE to="Alex">Make the requested edits to the frontend codebase</DELEGATE>
<DELEGATE to="Mia">Design the UI</DELEGATE>
<DELEGATE to="Sam">Write the PRD based on the user's requirements</DELEGATE>

You can delegate to multiple people at once.
After delegating, write a short response explaining who is doing what."""

content = content.replace(old_prompt, new_prompt)

with open('src/pages/api/execute.ts', 'w') as f:
    f.write(content)
