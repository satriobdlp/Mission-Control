import re

with open('src/pages/api/execute.ts', 'r') as f:
    content = f.read()

old_spawn = """    return new Promise((resolve) => {
      let output = '';
      let errorOutput = '';

      const child = spawn('agy', args, {"""

new_spawn = """    return new Promise((resolve) => {
      let output = '';
      let errorOutput = '';

      const config = getConfig();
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
          modelArg = f"{agentConf.provider}/{modelArg}";
        }
        args.push('--model', modelArg);
      }

      const child = spawn('agy', args, {
        env,"""
# Since I used an f-string which is python syntax inside JS string... Wait, I need to use JS template literal!
new_spawn = new_spawn.replace('f"{agentConf.provider}/{modelArg}"', '`${agentConf.provider}/${modelArg}`')

content = content.replace(old_spawn, new_spawn)

with open('src/pages/api/execute.ts', 'w') as f:
    f.write(content)

with open('src/pages/api/triage.ts', 'r') as f:
    triage_content = f.read()

old_triage = """    const args = [
      '-p', `SYSTEM: ${systemInstruction}\\n\\nUSER PROMPT: ${prompt}`,
      '--output-format', 'json',
      '--model', 'flash'
    ];"""

new_triage = """    const config = getConfig();
    let modelArg = 'flash';
    const triageConf = (config.agentsConfig || {})['triage'] || {};
    if (triageConf.model) {
      modelArg = triageConf.model;
      if (triageConf.provider && triageConf.provider !== 'gemini' && !modelArg.includes('/')) {
        modelArg = `${triageConf.provider}/${modelArg}`;
      }
    }

    const args = [
      '-p', `SYSTEM: ${systemInstruction}\\n\\nUSER PROMPT: ${prompt}`,
      '--output-format', 'json',
      '--model', modelArg
    ];"""

triage_content = triage_content.replace(old_triage, new_triage)

with open('src/pages/api/triage.ts', 'w') as f:
    f.write(triage_content)
