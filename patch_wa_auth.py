with open('src/pages/api/whatsapp.ts', 'r') as f:
    content = f.read()

auth_header_old = "      headers: { 'Content-Type': 'application/json' },"
auth_header_new = "      headers: { 'Content-Type': 'application/json', 'Authorization': 'Basic YWRtaW46bWlzc2lvbmNvbnRyb2w=' },"

content = content.replace(auth_header_old, auth_header_new)

with open('src/pages/api/whatsapp.ts', 'w') as f:
    f.write(content)
