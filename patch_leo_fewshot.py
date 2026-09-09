with open('src/pages/api/execute.ts', 'r') as f:
    content = f.read()

old_prompt = """You can delegate to multiple people at once.
After delegating, write a short response explaining who is doing what."""

new_prompt = """You can delegate to multiple people at once.
After delegating, write a short response explaining who is doing what.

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

content = content.replace(old_prompt, new_prompt)

with open('src/pages/api/execute.ts', 'w') as f:
    f.write(content)
