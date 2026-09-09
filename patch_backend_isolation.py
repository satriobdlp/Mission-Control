import re

with open('src/pages/api/execute.ts', 'r') as f:
    content = f.read()

old_logic = """      const config = getConfig();
      const env = { ...process.env };
      if (config.apiKeys) {
        config.apiKeys.forEach((k: any) => {
          const p = k.provider || 'gemini';
          if (p === 'gemini') env.GEMINI_API_KEY = k.key;
          else if (p === 'anthropic') env.ANTHROPIC_API_KEY = k.key;
          else if (p === 'openai') env.OPENAI_API_KEY = k.key;
        });
      }

      const agentConf = (config.agentsConfig || {})[agentName.toLowerCase()] || {};
      if (agentConf.model) {
        let modelArg = agentConf.model;
        if (agentConf.provider && agentConf.provider !== 'gemini' && !modelArg.includes('/')) {
          modelArg = `${agentConf.provider}/${modelArg}`;
        }
        args.push('--model', modelArg);
      }"""

new_logic = """      const config = getConfig();
      const env = { ...process.env };
      const agentConf = (config.agentsConfig || {})[agentName.toLowerCase()] || {};
      const targetProvider = agentConf.provider || 'gemini';

      if (config.apiKeys) {
        if (targetProvider === 'gemini_studio') {
          const studioKey = config.apiKeys.find((k:any) => (k.provider || 'gemini') === 'gemini')?.key;
          if (studioKey) env.GEMINI_API_KEY = studioKey;
        } else if (targetProvider === 'anthropic') {
          const anthropicKey = config.apiKeys.find((k:any) => k.provider === 'anthropic')?.key;
          if (anthropicKey) env.ANTHROPIC_API_KEY = anthropicKey;
        } else if (targetProvider === 'openai') {
          const openaiKey = config.apiKeys.find((k:any) => k.provider === 'openai')?.key;
          if (openaiKey) env.OPENAI_API_KEY = openaiKey;
        }
      }

      if (agentConf.model) {
        let modelArg = agentConf.model;
        if (targetProvider === 'anthropic' && !modelArg.includes('/')) {
          modelArg = `anthropic/${modelArg}`;
        } else if (targetProvider === 'openai' && !modelArg.includes('/')) {
          modelArg = `openai/${modelArg}`;
        }
        args.push('--model', modelArg);
      }"""

content = content.replace(old_logic, new_logic)

with open('src/pages/api/execute.ts', 'w') as f:
    f.write(content)

with open('src/pages/api/triage.ts', 'r') as f:
    content = f.read()

old_triage = """    const config = getConfig();
    const env = { ...process.env };
    
    // Inject all stored keys for each provider
    if (config.apiKeys) {
      config.apiKeys.forEach((k: any) => {
        const p = k.provider || 'gemini';
        if (p === 'gemini') env.GEMINI_API_KEY = k.key;
        else if (p === 'anthropic') env.ANTHROPIC_API_KEY = k.key;
        else if (p === 'openai') env.OPENAI_API_KEY = k.key;
      });
    }

    let modelArg = 'flash';
    const triageConf = (config.agentsConfig || {})['triage'] || {};
    if (triageConf.model) {
      modelArg = triageConf.model;
      if (triageConf.provider && triageConf.provider !== 'gemini' && !modelArg.includes('/')) {
        modelArg = `${triageConf.provider}/${modelArg}`;
      }
    }"""

new_triage = """    const config = getConfig();
    const env = { ...process.env };
    const triageConf = (config.agentsConfig || {})['triage'] || {};
    const targetProvider = triageConf.provider || 'gemini';

    if (config.apiKeys) {
      if (targetProvider === 'gemini_studio') {
        const studioKey = config.apiKeys.find((k:any) => (k.provider || 'gemini') === 'gemini')?.key;
        if (studioKey) env.GEMINI_API_KEY = studioKey;
      } else if (targetProvider === 'anthropic') {
        const anthropicKey = config.apiKeys.find((k:any) => k.provider === 'anthropic')?.key;
        if (anthropicKey) env.ANTHROPIC_API_KEY = anthropicKey;
      } else if (targetProvider === 'openai') {
        const openaiKey = config.apiKeys.find((k:any) => k.provider === 'openai')?.key;
        if (openaiKey) env.OPENAI_API_KEY = openaiKey;
      }
    }

    let modelArg = triageConf.model || 'flash';
    if (targetProvider === 'anthropic' && !modelArg.includes('/')) {
      modelArg = `anthropic/${modelArg}`;
    } else if (targetProvider === 'openai' && !modelArg.includes('/')) {
      modelArg = `openai/${modelArg}`;
    }"""

content = content.replace(old_triage, new_triage)

with open('src/pages/api/triage.ts', 'w') as f:
    f.write(content)
