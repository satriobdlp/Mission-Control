import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

# Add CRM to menuItems
menuItems_orig = "{ name: 'Radar', icon: 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z' },"
menuItems_new = "{ name: 'CRM', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z' },\n  " + menuItems_orig

content = content.replace(menuItems_orig, menuItems_new)

# Add crm to currentView types
type_orig = "type currentView = 'tasks' | 'office' | 'team' | 'extensions';"
type_new = "type currentView = 'tasks' | 'office' | 'team' | 'extensions' | 'crm';"
content = content.replace(type_orig, type_new)

# Add CRM component 
crm_component = """
function CRMView() {
  const [leads, setLeads] = useState<any[]>([]);
  
  useEffect(() => {
    fetch('/api/crm').then(res => res.json()).then(data => setLeads(data));
  }, []);

  return (
    <div className="text-[#e0d8c4] flex flex-col h-full overflow-hidden">
      <header className="mb-8">
        <h2 className="text-3xl font-bold text-[#e8b040] mb-2">CRM Pipeline</h2>
        <p className="text-[#c4b894]">Manage incoming leads and human handoffs from the WhatsApp Bridge.</p>
      </header>
      
      <div className="bg-[#1c1814] border border-[#2c241c] rounded-lg overflow-hidden flex-1 flex flex-col">
        <div className="overflow-y-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#241c14] text-[#c4b894] sticky top-0">
              <tr>
                <th className="px-6 py-4 font-medium">Name</th>
                <th className="px-6 py-4 font-medium">Phone Number</th>
                <th className="px-6 py-4 font-medium">Topic</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2c241c]">
              {leads.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-[#8a7c64]">
                    No leads yet. When Ava identifies a potential client, it will appear here.
                  </td>
                </tr>
              ) : (
                leads.map(lead => (
                  <tr key={lead.id} className="hover:bg-[#2a241c] transition-colors">
                    <td className="px-6 py-4 font-medium text-[#e0d8c4]">{lead.name}</td>
                    <td className="px-6 py-4 text-[#8aac5a] font-mono">{lead.phone}</td>
                    <td className="px-6 py-4 text-[#c4b894]">{lead.topic}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${lead.status === 'New' ? 'bg-[#3c2a1c] text-[#e8b040]' : lead.status === 'Human Handoff' ? 'bg-[#3c1c1c] text-[#e86040]' : 'bg-[#1c3c24] text-[#8aac5a]'}`}>
                        {lead.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-[#8a7c64]">
                      {new Date(lead.date).toLocaleDateString()} {new Date(lead.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
"""

content = content + "\n\n" + crm_component

# Add routing in index.tsx
router_orig = """            ) : currentView === 'extensions' ? (
              <ExtensionsView />
            ) : ("""
            
router_new = """            ) : currentView === 'extensions' ? (
              <ExtensionsView />
            ) : currentView === 'crm' ? (
              <CRMView />
            ) : ("""

content = content.replace(router_orig, router_new)

# Add valid view
valid_view_orig = "if (viewName === 'tasks' || viewName === 'office' || viewName === 'team' || viewName === 'extensions') {"
valid_view_new = "if (viewName === 'tasks' || viewName === 'office' || viewName === 'team' || viewName === 'extensions' || viewName === 'crm') {"
content = content.replace(valid_view_orig, valid_view_new)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
