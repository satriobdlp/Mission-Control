import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

# Update placeholders
content = content.replace("defaultModel: 'gemini-2.5-pro'", "defaultModel: 'gemini-3.1-pro-high'")
content = content.replace("defaultModel: 'claude-3-opus-20240229'", "defaultModel: 'claude-opus-4-6-thinking'")
content = content.replace("defaultModel: 'gemini-2.5-flash'", "defaultModel: 'claude-sonnet-4-6'", 1) # Only Mia
content = content.replace("defaultModel: 'gpt-4o'", "defaultModel: 'gpt-oss-120b-medium'")
content = content.replace("defaultModel: 'gemini-2.5-flash'", "defaultModel: 'gemini-3.8-flash-high'") # Triage

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
