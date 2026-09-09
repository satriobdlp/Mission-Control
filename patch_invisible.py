import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

old_dropdowns = """                {effortOptions.length > 0 && (
                  <div className="flex flex-col space-y-1 w-24">
                    <label className="text-[10px] font-bold text-[#6a5c40] uppercase tracking-wider">Effort</label>
                    <select 
                      value={effort} 
                      onChange={e => handleEffortSelect(e.target.value)}
                      className="w-full bg-[#1c1815] border border-[#2a2620] rounded-md p-2 text-sm text-[#c4b894] focus:outline-none focus:border-[#e8b040] capitalize"
                    >
                      {effortOptions.map(opt => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>
                )}"""

new_dropdowns = """                <div className={`flex flex-col space-y-1 w-24 ${effortOptions.length === 0 ? 'invisible' : ''}`}>
                  <label className="text-[10px] font-bold text-[#6a5c40] uppercase tracking-wider">Effort</label>
                  <select 
                    value={effort} 
                    onChange={e => handleEffortSelect(e.target.value)}
                    className="w-full bg-[#1c1815] border border-[#2a2620] rounded-md p-2 text-sm text-[#c4b894] focus:outline-none focus:border-[#e8b040] capitalize"
                  >
                    {effortOptions.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>"""

content = content.replace(old_dropdowns, new_dropdowns)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
