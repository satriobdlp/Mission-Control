import re

with open('src/pages/index.tsx', 'r') as f:
    content = f.read()

# Replace Table Header
header_old = """            <thead className="bg-[#241c14] text-[#c4b894] sticky top-0">
              <tr>
                <th className="px-6 py-4 font-medium">Name</th>
                <th className="px-6 py-4 font-medium">Phone Number</th>
                <th className="px-6 py-4 font-medium">Topic</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Date</th>
              </tr>
            </thead>"""

header_new = """            <thead className="bg-[#241c14] text-[#c4b894] sticky top-0">
              <tr>
                <th className="px-6 py-4 font-medium">Name</th>
                <th className="px-6 py-4 font-medium">Topic</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Date</th>
              </tr>
            </thead>"""

content = content.replace(header_old, header_new)


# Replace Empty State Colspan
empty_old = """                  <td colSpan={5} className="px-6 py-8 text-center text-[#8a7c64]">"""
empty_new = """                  <td colSpan={4} className="px-6 py-8 text-center text-[#8a7c64]">"""
content = content.replace(empty_old, empty_new)

# Replace Row Data
row_old = """                      <td className="px-6 py-4 font-medium text-[#e0d8c4]">{lead.name}</td>
                      <td className="px-6 py-4 text-[#8aac5a] font-mono">{lead.phone}</td>
                      <td className="px-6 py-4 text-[#c4b894]">{lead.topic}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${lead.status === 'New' ? 'bg-[#3c2a1c] text-[#e8b040]' : lead.status === 'Human Handoff' ? 'bg-[#3c1c1c] text-[#e86040]' : 'bg-[#1c3c24] text-[#8aac5a]'}`}>
                          {lead.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-[#8a7c64]">
                        {new Date(lead.date).toLocaleDateString()} {new Date(lead.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </td>"""

row_new = """                      <td className="px-6 py-4 font-medium text-[#e0d8c4]">{lead.name}</td>
                      <td className="px-6 py-4 text-[#c4b894]">{lead.topic}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${lead.status?.toLowerCase() === 'prospect' ? 'bg-[#3c2a1c] text-[#e8b040]' : lead.status?.toLowerCase() === 'leads' ? 'bg-[#1c3c24] text-[#8aac5a]' : 'bg-[#3c1c1c] text-[#e86040]'}`}>
                          {lead.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-[#8a7c64]">
                        {new Date(lead.date).toLocaleDateString()} {new Date(lead.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </td>"""

content = content.replace(row_old, row_new)


# Replace Expanded Row Colspan
expand_old = """                        <td colSpan={5} className="px-6 py-6 border-l-4 border-[#e8b040]">"""
expand_new = """                        <td colSpan={4} className="px-6 py-6 border-l-4 border-[#e8b040]">"""
content = content.replace(expand_old, expand_new)

with open('src/pages/index.tsx', 'w') as f:
    f.write(content)
