import re

with open('src/pages/api/execute.ts', 'r') as f:
    content = f.read()

old_env = """    const config = getConfig();
    const activeKey = config.apiKeys?.find((k: any) => k.isActive)?.key;
    const env = { ...process.env };
    if (activeKey) env.GEMINI_API_KEY = activeKey;

    const child = spawn('agy', args, { shell: false, env });"""

new_env = """    const config = getConfig();
    const env = { ...process.env };
    
    // Inject active keys for each provider
    if (config.apiKeys) {
      config.apiKeys.forEach((k: any) => {
        if (k.isActive) {
          const p = k.provider || 'gemini';
          if (p === 'gemini') env.GEMINI_API_KEY = k.key;
          else if (p === 'anthropic') env.ANTHROPIC_API_KEY = k.key;
          else if (p === 'openai') env.OPENAI_API_KEY = k.key;
        }
      });
    }

    const child = spawn('agy', args, { shell: false, env });"""

content = content.replace(old_env, new_env)

with open('src/pages/api/execute.ts', 'w') as f:
    f.write(content)

with open('src/pages/api/triage.ts', 'r') as f:
    content2 = f.read()

content2 = content2.replace(old_env, new_env)

with open('src/pages/api/triage.ts', 'w') as f:
    f.write(content2)

