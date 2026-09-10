import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

# Fix the destructured arguments
old_destruct = "  addLiveActivity,\n  agentProfiles\n}: {"
new_destruct = "  addLiveActivity,\n  agentProfiles,\n  directTarget,\n  setDirectTarget\n}: {"
content = content.replace(old_destruct, new_destruct)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
