import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

# Replace the mangled line with a clean React className
content = re.sub(r'className=\{.*?ext-sm.*?\}\>\{statusMsg\}', 'className={`text-sm ${statusMsg.includes("success") ? "text-green-500" : "text-[#ff5f56]"}`}>{statusMsg}', content)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
