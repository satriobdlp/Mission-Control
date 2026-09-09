import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

# 1. Change H1 title colors
content = content.replace('className="text-[#ff5f56] text-3xl font-bold mb-2 tracking-tight"', 'className="text-[#e0d8c4] text-3xl font-bold mb-2 tracking-tight"')

# 2. ConnectionsManager outer card background
content = content.replace('<div className="bg-[#1c1815] border border-[#2a2620] rounded-xl p-6 relative">', '<div className="bg-[#121110] border border-[#2a2620] rounded-xl p-6 relative">')

# 3. ConnectionsManager inner card backgrounds
content = content.replace('className="flex items-center justify-between p-4 bg-[#121110] border border-[#2a2620] rounded-lg"', 'className="flex items-center justify-between p-4 bg-[#1c1815] border border-[#2a2620] rounded-lg"')

# 4. Add button color (make it gold)
old_add_btn = 'className="bg-[#ff5f56] hover:bg-red-500 text-white px-5 py-2 rounded-md text-sm font-bold flex items-center shadow-lg transition-colors"'
new_add_btn = 'className="bg-[#2a2620] hover:bg-[#3d3730] text-white border border-[#3d3730] px-5 py-2 rounded-md text-sm font-bold flex items-center transition-colors"'
content = content.replace(old_add_btn, new_add_btn)

# 5. Toggle switch color (make it green instead of red)
old_toggle = 'className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors ${k.isActive ? \'bg-[#ff5f56]\' : \'bg-[#2a2620]\'}`}'
new_toggle = 'className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors ${k.isActive ? \'bg-[#8aac5a]\' : \'bg-[#2a2620]\'}`}'
content = content.replace(old_toggle, new_toggle)

# 6. Modal Save button color (make it gold/dark instead of red)
old_modal_save = 'className="bg-[#ff5f56] hover:bg-red-500 text-white px-8 py-2 rounded-md text-sm font-bold shadow-lg transition-colors"'
new_modal_save = 'className="bg-[#e8b040] hover:brightness-110 text-[#0c0a08] px-8 py-2 rounded-md text-sm font-bold transition-colors"'
content = content.replace(old_modal_save, new_modal_save)

# 7. Edit/Delete buttons. Delete is fine red. Edit is #8a7c60. Let's make Edit gold on hover.
content = content.replace('className="flex flex-col items-center text-[#8a7c60] hover:text-[#e0d8c4] transition-colors"', 'className="flex flex-col items-center text-[#8a7c60] hover:text-[#e8b040] transition-colors"')

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
