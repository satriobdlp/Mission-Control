import re

with open('src/pages/api/execute.ts', 'r') as f:
    content = f.read()

insert = """    // Pass the command to agy with the system prompt injected
    const fullPrompt = `SYSTEM INSTRUCTION: ${systemPrompt}\\n\\nUSER PROMPT: ${command}`;"""

new_code = """    // Pass the command to agy with the system prompt injected
    let finalCommand = command;
    if (agentName === 'Leo') {
      finalCommand += `\n\n[CRITICAL SYSTEM OVERRIDE: LEO, YOU ARE FORBIDDEN FROM WRITING FILES, EXECUTING BASH, OR DOING THE TASK YOURSELF. YOU MUST DELEGATE IT USING XML TAGS. EG: <DELEGATE to="Alex">Write the PRD</DELEGATE>]`;
    }
    const fullPrompt = `SYSTEM INSTRUCTION: ${systemPrompt}\\n\\nUSER PROMPT: ${finalCommand}`;"""

content = content.replace(insert, new_code)

with open('src/pages/api/execute.ts', 'w') as f:
    f.write(content)
