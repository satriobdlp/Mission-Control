import re

with open('src/lib/agentExecutor.ts', 'r') as f:
    content = f.read()

old_code = """        systemPrompt: (() => {
          const profile = agentProfiles?.[agentName.toLowerCase()];
          if (!profile) return undefined;
          const parts = [profile.skillset, profile.personality].filter(Boolean);
          return parts.length > 0 ? parts.join('\\n\\n') : (profile.systemPrompt !== 'Auto-generated' ? profile.systemPrompt : undefined);
        })()"""

new_code = """        systemPrompt: undefined // FORCED BACKEND OVERRIDE"""

content = content.replace(old_code, new_code)

with open('src/lib/agentExecutor.ts', 'w') as f:
    f.write(content)
