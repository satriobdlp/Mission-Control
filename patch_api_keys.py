import re

with open('src/pages/api/execute.ts', 'r') as f:
    content = f.read()

# Add getConfig import
content = content.replace("import { spawn } from 'child_process';", "import { spawn } from 'child_process';\nimport { getConfig } from './settings';")

# Find spawn and inject env
old_spawn = "const child = spawn('agy', args, { shell: false });"
new_spawn = """    const config = getConfig();
    const activeKey = config.apiKeys?.find((k: any) => k.isActive)?.key;
    const env = { ...process.env };
    if (activeKey) env.GEMINI_API_KEY = activeKey;

    const child = spawn('agy', args, { shell: false, env });"""

content = content.replace(old_spawn, new_spawn)

with open('src/pages/api/execute.ts', 'w') as f:
    f.write(content)

with open('src/pages/api/triage.ts', 'r') as f:
    content2 = f.read()

content2 = content2.replace("import { spawn } from 'child_process';", "import { spawn } from 'child_process';\nimport { getConfig } from './settings';")
content2 = content2.replace(old_spawn, new_spawn)

with open('src/pages/api/triage.ts', 'w') as f:
    f.write(content2)

