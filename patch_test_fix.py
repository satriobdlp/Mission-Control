import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

old_test = """    const testKey = async (id: string) => {
      setTestingId(id);
      try {
        const res = await fetch('/api/test-key', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id })
        });"""

new_test = """    const testKey = async (id: string) => {
      setTestingId(id);
      try {
        const keyObj = apiKeys.find(k => k.id === id);
        const res = await fetch('/api/test-key', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            id, 
            provider: keyObj?.provider || 'gemini',
            key: keyObj?.isMasked ? undefined : keyObj?.key 
          })
        });"""

content = content.replace(old_test, new_test)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
