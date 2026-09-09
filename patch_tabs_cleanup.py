import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

content = content.replace("{activeTab === 'password' && (\n            {activeTab === \"password\" && (<div>", "{activeTab === 'password' && (\n            <div>")
content = content.replace(")}           <div className=\"flex items-center justify-between pt-4\">", ")}           <div className=\"flex items-center justify-between pt-4\">")
# Wait, let's just do a blanket regex to clean up double brackets if they exist.
# Or better, just restore the file and do it right, but I don't have a backup.
# Let's inspect the exact lines around the error.
