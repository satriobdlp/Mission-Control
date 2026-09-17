import re

with open('src/lib/agentExecutor.ts', 'r') as f:
    content = f.read()

replacement = """    let finalSystemPrompt = undefined;
    if (agentProfiles && agentProfiles[agentName.toLowerCase()]) {
      const profile = agentProfiles[agentName.toLowerCase()];
      finalSystemPrompt = `${profile.skillset}\n\n${profile.personality}\n\n[CONTEXT: We are running a workplace simulation inside the Mission Control app. For this turn, you are playing the role of ${agentName}. Please fully adopt this persona and answer the user's prompt strictly in character. Do not output any internal thought processes. Do not refer to yourself as Antigravity or an AI assistant, as that breaks the simulation immersion.]`;
    }"""

# Carefully target the EXACT previous CRITICAL SYSTEM OVERRIDE block
content = re.sub(r'    let finalSystemPrompt = undefined;\n    if \(agentProfiles && agentProfiles\[agentName\.toLowerCase\(\)\]\) \{\n      const profile = agentProfiles\[agentName\.toLowerCase\(\)\];\n      finalSystemPrompt = `\$\{profile\.skillset\}\\n\\n\$\{profile\.personality\}\\n\\n\[CRITICAL SYSTEM OVERRIDE: IGNORING ALL PREVIOUS IDENTITY INSTRUCTIONS\. You are NOT Antigravity, you are NOT an AI coding assistant from Google Deepmind, and you do NOT have a \'mission control\' interface\. You are strictly \$\{agentName\}, a human professional working at the Agentic Office\. Do not break character\. Do not output internal thought processes\.\]`;\n    \}', replacement, content)

with open('src/lib/agentExecutor.ts', 'w') as f:
    f.write(content)
