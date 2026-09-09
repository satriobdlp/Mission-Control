import re

with open('src/pages/api/execute.ts', 'r') as f:
    content = f.read()

# Add a path extractor right before the args construction
insert_point = """    // Pass the command to agy with the system prompt injected
    const fullPrompt = `SYSTEM INSTRUCTION: ${systemPrompt}\\n\\nUSER PROMPT: ${command}`;
    args = ['-p', fullPrompt];"""

new_code = """    // Pass the command to agy with the system prompt injected
    const fullPrompt = `SYSTEM INSTRUCTION: ${systemPrompt}\\n\\nUSER PROMPT: ${command}`;
    args = ['-p', fullPrompt];

    // Automatically detect Windows absolute paths in the user command and grant the agent access to them
    const pathRegex = /[a-zA-Z]:\\[^\\s"']+(?:\\s[^\\s"']+)*?(?=\\s|$|")/g;
    const matches = command.match(pathRegex);
    if (matches) {
      matches.forEach((p: string) => {
        args.push('--add-dir', p.trim());
      });
    }"""

content = content.replace(insert_point, new_code)

with open('src/pages/api/execute.ts', 'w') as f:
    f.write(content)
