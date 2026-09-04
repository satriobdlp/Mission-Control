with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

memory_old = """function MemoryView() {
  const [memories, setMemories] = useState<any[]>([]);
  
  useEffect(() => {
    fetch('/api/memory').then(res => res.json()).then(data => setMemories(data));
  }, []);"""

memory_new = """function MemoryView() {
  const [memories, setMemories] = useState<any[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<{filename: string, content: string} | null>(null);
  const [isLoadingDoc, setIsLoadingDoc] = useState(false);
  
  useEffect(() => {
    fetch('/api/memory').then(res => res.json()).then(data => setMemories(data));
  }, []);

  const openDocument = async (filename: string) => {
    setIsLoadingDoc(true);
    try {
      const res = await fetch(`/api/memory?file=${encodeURIComponent(filename)}`);
      const data = await res.json();
      setSelectedDoc({ filename, content: data.content });
    } catch (e) {
      console.error(e);
    }
    setIsLoadingDoc(false);
  };"""

content = content.replace(memory_old, memory_new)

card_old = """        {memories.map(mem => (
          <div key={mem.id} className="bg-[#1c1814] border border-[#2c241c] rounded-xl p-6 hover:border-[#e8b040]/50 transition-colors cursor-pointer group shadow-md flex flex-col">"""

card_new = """        {memories.map(mem => (
          <div key={mem.id} onClick={() => openDocument(mem.filename)} className="bg-[#1c1814] border border-[#2c241c] rounded-xl p-6 hover:border-[#e8b040]/50 transition-colors cursor-pointer group shadow-md flex flex-col relative overflow-hidden">
            {isLoadingDoc && <div className="absolute inset-0 bg-[#1c1814]/80 flex items-center justify-center"><div className="w-6 h-6 border-2 border-[#e8b040] border-t-transparent rounded-full animate-spin"></div></div>}"""

content = content.replace(card_old, card_new)

modal_html = """
      {/* Document Modal */}
      {selectedDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 md:p-8">
          <div className="bg-[#1c1814] border border-[#2c241c] rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-6 border-b border-[#2c241c] bg-[#14100c] rounded-t-xl">
              <div className="flex items-center space-x-3">
                <svg className="w-6 h-6 text-[#e8b040]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                <h3 className="text-xl font-bold text-[#e0d8c4]">{selectedDoc.filename}</h3>
              </div>
              <button onClick={() => setSelectedDoc(null)} className="text-[#8a7c64] hover:text-white transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>
            <div className="p-8 overflow-y-auto bg-[#0c0a08] flex-1 font-mono text-sm leading-relaxed text-[#c4b894] whitespace-pre-wrap">
              {selectedDoc.content}
            </div>
          </div>
        </div>
      )}
"""

content = content.replace("    </div>\n  );\n}\n", modal_html + "    </div>\n  );\n}\n")

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
