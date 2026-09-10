import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

old_typedef = "    agentProfiles: Record<string, TeamMember>;\n  }) => {"
new_typedef = "    agentProfiles: Record<string, TeamMember>;\n    directTarget: string;\n    setDirectTarget: (target: string) => void;\n  }) => {"
content = content.replace(old_typedef, new_typedef)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
