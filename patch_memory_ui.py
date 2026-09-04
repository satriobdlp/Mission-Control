import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

# 1. Update currentView type to include memory
type_orig = "type currentView = 'tasks' | 'office' | 'team' | 'extensions' | 'crm';"
type_new = "type currentView = 'tasks' | 'office' | 'team' | 'extensions' | 'crm' | 'memory';"
content = content.replace(type_orig, type_new)

# 2. Add MemoryView component
memory_component = """
function MemoryView() {
  const [memories, setMemories] = useState<any[]>([]);
  
  useEffect(() => {
    fetch('/api/memory').then(res => res.json()).then(data => setMemories(data));
  }, []);

  return (
    <div className="text-[#e0d8c4] flex flex-col h-full overflow-hidden">
      <header className="mb-8 flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-[#e8b040] mb-2">System Memory (RAG)</h2>
          <p className="text-[#c4b894]">Knowledge base documents for agents to reference autonomously.</p>
        </div>
        <button className="bg-[#e8b040] hover:bg-[#c89838] text-[#100e0a] font-bold py-2 px-6 rounded-md transition-colors flex items-center space-x-2 shadow-lg">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
          <span>Upload Document</span>
        </button>
      </header>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-y-auto pb-8">
        {memories.map(mem => (
          <div key={mem.id} className="bg-[#1c1814] border border-[#2c241c] rounded-xl p-6 hover:border-[#e8b040]/50 transition-colors cursor-pointer group shadow-md flex flex-col">
            <div className="flex justify-between items-start mb-4">
              <div className="bg-[#241c14] p-3 rounded-lg group-hover:bg-[#e8b040]/10 transition-colors">
                <svg className="w-8 h-8 text-[#e8b040]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
              </div>
              <span className="text-xs font-mono text-[#8a7c64] bg-[#241c14] px-2 py-1 rounded">{(mem.size / 1024).toFixed(1)} KB</span>
            </div>
            <h3 className="font-bold text-[#e0d8c4] mb-2 text-lg truncate" title={mem.filename}>{mem.filename}</h3>
            <div className="mt-auto pt-4 border-t border-[#2c241c] flex justify-between items-center text-xs text-[#8a7c64]">
              <span>Active in Brain</span>
              <span>{new Date(mem.date).toLocaleDateString()}</span>
            </div>
          </div>
        ))}
        {memories.length === 0 && (
          <div className="col-span-full py-12 text-center text-[#8a7c64] border-2 border-dashed border-[#2c241c] rounded-xl">
            No documents in memory yet. Upload your first PRD or knowledge base.
          </div>
        )}
      </div>
    </div>
  );
}
"""

content = content + "\n\n" + memory_component

# 3. Add routing logic
router_orig = """          ) : currentView === 'crm' ? (
            <CRMView />
          ) : ("""
router_new = """          ) : currentView === 'crm' ? (
            <CRMView />
          ) : currentView === 'memory' ? (
            <MemoryView />
          ) : ("""
content = content.replace(router_orig, router_new)

# 4. Add valid view checking
valid_view_orig = "if (viewName === 'tasks' || viewName === 'office' || viewName === 'team' || viewName === 'extensions' || viewName === 'crm') {"
valid_view_new = "if (viewName === 'tasks' || viewName === 'office' || viewName === 'team' || viewName === 'extensions' || viewName === 'crm' || viewName === 'memory') {"
content = content.replace(valid_view_orig, valid_view_new)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
