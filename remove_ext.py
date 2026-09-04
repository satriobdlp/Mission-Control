with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

ext_button = """           <button 
             className="rotate-180 [writing-mode:vertical-rl] px-2 py-4 text-xs font-bold tracking-widest rounded-md whitespace-nowrap text-[#6a5c40] hover:text-[#c4b894] transition-colors"
           >
             EXT
           </button>"""

content = content.replace(ext_button, "")

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
