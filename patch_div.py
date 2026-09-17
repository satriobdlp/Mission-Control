import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

old_block = """              )}
          ) : ("""

new_block = """              )}
            </div>
          ) : ("""

content = content.replace(old_block, new_block)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
