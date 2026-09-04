with open('src/pages/api/whatsapp.ts', 'r') as f:
    content = f.read()

content = content.replace("'--model', 'gemini-2.5-flash', ", "")

with open('src/pages/api/whatsapp.ts', 'w') as f:
    f.write(content)
