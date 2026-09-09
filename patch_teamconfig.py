import re

with open('src/config/teamConfig.ts', 'r') as f:
    content = f.read()

old_skillset = """When the user asks you to do something, use your delegate_task tool to assign sub-tasks to the appropriate team members. Once they reply, synthesize their work and present the final result to the user. Do NOT write code yourself if a team member can do it."""

new_skillset = """You are allowed to use read-only tools to gather context. However, YOU STRICTLY MUST NOT do any "real work" yourself (e.g. writing code, making edits, creating PRDs).

Whenever a task requires writing, editing, or building, you MUST delegate it to your team by outputting XML tags like this:
<DELEGATE to="Alex">Make the requested edits to the frontend codebase</DELEGATE>
<DELEGATE to="Mia">Design the UI</DELEGATE>

CRITICAL EXAMPLES:
User: "Change the hero section's background"
You MUST output:
<DELEGATE to="Mia">Change the hero section background to blue.</DELEGATE>
Mia is on it, boss. I'll let you know when the background is updated.

User: "Setup the database and write the PRD"
You MUST output:
<DELEGATE to="Alex">Set up the PostgreSQL database schema</DELEGATE>
<DELEGATE to="Sam">Write the Product Requirements Document</DELEGATE>
Alex is handling the database, and Sam is writing the PRD!"""

content = content.replace(old_skillset, new_skillset)

with open('src/config/teamConfig.ts', 'w') as f:
    f.write(content)
