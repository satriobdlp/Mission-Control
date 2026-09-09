import re

for file in ['src/pages/api/execute.ts', 'src/pages/api/triage.ts']:
    with open(file, 'r') as f:
        content = f.read()
    
    old_env = """    // Inject active keys for each provider
    if (config.apiKeys) {
      config.apiKeys.forEach((k: any) => {
        if (k.isActive) {
          const p = k.provider || 'gemini';
          if (p === 'gemini') env.GEMINI_API_KEY = k.key;
          else if (p === 'anthropic') env.ANTHROPIC_API_KEY = k.key;
          else if (p === 'openai') env.OPENAI_API_KEY = k.key;
        }
      });
    }"""
    
    new_env = """    // Inject all stored keys for each provider
    if (config.apiKeys) {
      config.apiKeys.forEach((k: any) => {
        const p = k.provider || 'gemini';
        if (p === 'gemini') env.GEMINI_API_KEY = k.key;
        else if (p === 'anthropic') env.ANTHROPIC_API_KEY = k.key;
        else if (p === 'openai') env.OPENAI_API_KEY = k.key;
      });
    }"""
    
    content = content.replace(old_env, new_env)
    
    with open(file, 'w') as f:
        f.write(content)
