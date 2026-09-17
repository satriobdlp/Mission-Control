import re

with open('src/lib/agentExecutor.ts', 'r') as f:
    content = f.read()

replacement = """    let finalSystemPrompt = undefined;
    if (agentProfiles && agentProfiles[agentName.toLowerCase()]) {
      const profile = agentProfiles[agentName.toLowerCase()];
      finalSystemPrompt = `${profile.skillset}\n\n${profile.personality}\n\n[CONTEXT: We are running a workplace simulation inside the Mission Control app. For this turn, you are playing the role of ${agentName}. Please fully adopt this persona and answer the user's prompt strictly in character. Do not output any internal thought processes. Do not refer to yourself as Antigravity or an AI assistant, as that breaks the simulation immersion.]`;
    }"""

content = re.sub(r'    let finalSystemPrompt = undefined;\n    if \(agentProfiles && agentProfiles\[agentName\.toLowerCase\(\)\]\) \{[\s\S]*?\}', replacement, content)

with open('src/lib/agentExecutor.ts', 'w') as f:
    f.write(content)
