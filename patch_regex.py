import re

with open('src/pages/api/execute.ts', 'r') as f:
    content = f.read()

old_regex = """const pathRegex = /[a-zA-Z]:\\\\[^\\\\s"']+(?:\\\\s[^\\\\s"']+)*?(?=\\\\s|$|")/g;"""
new_regex = """const pathRegex = /[a-zA-Z]:\\\\[a-zA-Z0-9\\s\\\\-_]+/g;"""

content = content.replace(old_regex, new_regex)

with open('src/pages/api/execute.ts', 'w') as f:
    f.write(content)
