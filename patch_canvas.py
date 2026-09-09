import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

# 1. Update the component definition
old_def = "const PixelOfficeCanvas = ({ agents }: { agents: Agent[] }) => {"
new_def = "const PixelOfficeCanvas = ({ agents, activeTeam }: { agents: Agent[], activeTeam: string }) => {"
content = content.replace(old_def, new_def)

# 2. Update PAL to depend on activeTeam
old_pal = """      const PAL = {
        wall: '#cbb6a6',
        wallTop: '#e2d1c3',
        wallShadow: '#261b1b',
        floorA: '#e6ccaf',
        floorALine: '#d4b796',
        floorB: '#e6ccaf',
        floorBLine: '#d4b796',
        rugRed1: '#c45c55',
        rugRed2: '#da756b',
        rugTeal1: '#4a827c',
        rugTeal2: '#5ba69d',"""

new_pal = """      const isComms = activeTeam === 'Ava';
      const PAL = {
        wall: isComms ? '#a6b6cb' : '#cbb6a6',
        wallTop: isComms ? '#c3d1e2' : '#e2d1c3',
        wallShadow: '#261b1b',
        floorA: isComms ? '#d0d8e0' : '#e6ccaf',
        floorALine: isComms ? '#b0c0d0' : '#d4b796',
        floorB: isComms ? '#d0d8e0' : '#e6ccaf',
        floorBLine: isComms ? '#b0c0d0' : '#d4b796',
        rugRed1: isComms ? '#5c55c4' : '#c45c55', // Purple rug for comms
        rugRed2: isComms ? '#756bda' : '#da756b',
        rugTeal1: isComms ? '#824a7c' : '#4a827c',
        rugTeal2: isComms ? '#a65b9d' : '#5ba69d',"""
content = content.replace(old_pal, new_pal)

# 3. Update the JSX where PixelOfficeCanvas is called
old_jsx = "<PixelOfficeCanvas agents={agents} />"
new_jsx = """<PixelOfficeCanvas 
              agents={agents.filter(a => directTarget === 'Leo' ? ['Leo', 'Alex', 'Mia', 'Sam'].includes(a.name) : ['Ava', 'Kai', 'Nora'].includes(a.name))} 
              activeTeam={directTarget} 
            />"""
content = content.replace(old_jsx, new_jsx)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
