import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

# Replace sender: 'You' with sender: 'User'
# Wait! If I just replace sender: 'You' with sender: 'User', then we get TWO 'User' messages!
# Let me just completely delete the first setMessages call.
pattern = r"setMessages\(prev => \[\.\.\.prev, \{ sender: 'You', text: inputText.*?\n"
content, count = re.subn(pattern, "", content)
print(f"Removed {count} 'You' setMessages.")

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
