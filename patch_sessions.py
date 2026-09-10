import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

# Replace state declaration
old_state = "  const [sessionId, setSessionId] = useState<string>('default-session');"
new_state = """  const [leoSessionId, setLeoSessionId] = useState<string>('default-leo-session');
  const [avaSessionId, setAvaSessionId] = useState<string>('default-ava-session');
  
  const sessionId = directTarget === 'Leo' ? leoSessionId : avaSessionId;
  const setSessionId = (newId: string | ((prev: string) => string)) => {
    if (directTarget === 'Leo') setLeoSessionId(newId as string);
    else setAvaSessionId(newId as string);
  };"""
content = content.replace(old_state, new_state)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
