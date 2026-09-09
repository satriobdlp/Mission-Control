import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

find_str = """<div className="flex items-center justify-between pt-4">
            <p className={`text-sm ${statusMsg.includes('success') ? 'text-green-500' : 'text-[#ff5f56]'}`}>{statusMsg}</p>
            <button 
              onClick={handleSave}
              className="bg-[#2a2620] hover:bg-[#3d3730] text-white px-6 py-2 rounded-md text-sm font-semibold transition-colors cursor-pointer border border-[#3d3730]"
            >
              Save Changes
            </button>
          </div>"""

replace_str = """{activeTab === 'password' && (<div className="flex items-center justify-between pt-4">
            <p className={`text-sm ${statusMsg.includes('success') ? 'text-green-500' : 'text-[#ff5f56]'}`}>{statusMsg}</p>
            <button 
              onClick={handleSave}
              className="bg-[#2a2620] hover:bg-[#3d3730] text-white px-6 py-2 rounded-md text-sm font-semibold transition-colors cursor-pointer border border-[#3d3730]"
            >
              Save Password
            </button>
          </div>)}"""

content = content.replace(find_str, replace_str)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
