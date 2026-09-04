with open('src/pages/api/whatsapp.ts', 'r') as f:
    content = f.read()

content = content.replace('--no-tools', '-p')
content = content.replace('agy --system-instruction', 'agy -p --system-instruction') # oops system instruction flag? Let's check if it exists

with open('src/pages/api/whatsapp.ts', 'w') as f:
    f.write(content)
