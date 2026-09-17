import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

old_render = """            sessionId={sessionId} setSessionId={setSessionId} isChatExpanded={isChatExpanded} setIsChatExpanded={setIsChatExpanded}
          />"""

new_render = """            sessionId={sessionId} setSessionId={setSessionId} isChatExpanded={isChatExpanded} setIsChatExpanded={setIsChatExpanded}
            directTarget={directTarget} setDirectTarget={setDirectTarget}
          />"""

content = content.replace(old_render, new_render)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
