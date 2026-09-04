with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

orig = """          ) : currentView === 'extensions' ? (
            <ExtensionsView />
          ) : ("""

new_str = """          ) : currentView === 'extensions' ? (
            <ExtensionsView />
          ) : currentView === 'crm' ? (
            <CRMView />
          ) : ("""

content = content.replace(orig, new_str)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
