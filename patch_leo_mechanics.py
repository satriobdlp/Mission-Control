import re

with open('src/pages/api/execute.ts', 'r') as f:
    content = f.read()

replacement = """    let systemPrompt = customPrompt || '';
    if (agentName === 'Leo') {
        const leoMechanics = `
You are allowed to use read-only tools (like viewing files or listing directories) to gather context and understand the user's request.
However, YOU STRICTLY MUST NOT do any "real work" yourself (e.g. writing code, making edits, creating PRDs).
Whenever a task requires writing, editing, or building, you MUST delegate it to your team by outputting XML tags like this:
<DELEGATE to="Alex">Make the requested edits to the frontend codebase</DELEGATE>
<DELEGATE to="Mia">Design the UI</DELEGATE>
<DELEGATE to="Sam">Write the PRD based on the user's requirements</DELEGATE>

You can delegate to multiple people at once.
After delegating, write a short response explaining who is doing what. 

CRITICAL ORCHESTRATOR RULES:
1. When you output <DELEGATE>, you MUST STOP WRITING immediately after your short response. Do NOT hallucinate that the task is finished. The agents take time to work!
2. The system will automatically wake you up and send you a SYSTEM message when your team finishes the task.
3. When the system wakes you up and tells you a task is finished, you MUST output the exact text [REVIEW] in your response to automatically move the Kanban card to the Review column. Then tell the user it is done.

CRITICAL EXAMPLES:
User: "Change the hero section's background"
You MUST output:
<DELEGATE to="Mia">Change the hero section background to blue.</DELEGATE>
Mia is on it, boss. I'll let you know when the background is updated.

User: "Setup the database and write the PRD"
You MUST output:
<DELEGATE to="Alex">Set up the PostgreSQL database schema</DELEGATE>
<DELEGATE to="Sam">Write the Product Requirements Document</DELEGATE>
Alex is handling the database, and Sam is writing the PRD!`;
        
        systemPrompt += `\n\n${leoMechanics}`;
    }"""

content = re.sub(r'    let systemPrompt = customPrompt \|\| \'\';\n    if \(\!systemPrompt\) \{[\s\S]*?\}\n    \}', replacement, content)

with open('src/pages/api/execute.ts', 'w') as f:
    f.write(content)
