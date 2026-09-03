const fs = require('fs');
let content = fs.readFileSync('src/pages/index.tsx', 'utf8');

const startMarker = '{/* Right Sidebar Panel */}';
const endMarker = '    </div>\n  );\n};';

const startIndex = content.indexOf(startMarker);
const endIndex = content.indexOf(endMarker, startIndex);

if (startIndex === -1 || endIndex === -1) {
  console.log("Could not find boundaries");
  process.exit(1);
}

const replacement = `{/* Right Sidebar Panel */}
      <div className="flex-[1.2] bg-[#0c0a08] border border-[#2c2618] rounded-2xl flex flex-col shadow-2xl min-w-[380px] max-h-[calc(100vh-4rem)] overflow-hidden">
        
        {/* Header */}
        <div className="flex border-b border-[#2c2618] bg-[#100e0a]">
          <div className="flex-1 py-3 px-4 text-xs font-bold text-[#e8b040] flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-[#8aac5a] animate-pulse"></span>
            <span>Antigravity CLI</span>
          </div>
        </div>

        {/* Chat History */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
          {messages.length === 0 ? (
            <div className="text-[#6a5c40] text-xs text-center mt-10">
              Terminal ready.
            </div>
          ) : (
            messages.map((msg, idx) => (
              <div key={idx} className="flex flex-col bg-[#100e0a] border border-[#2c2618] p-3 rounded-lg">
                <span className="font-bold text-[#e8b040] mb-1">
                  {msg.sender} <span className="text-[#6a5c40] font-normal text-[9px] ml-1">{msg.time}</span>
                </span>
                <span className="text-[#e0d8c4] text-xs leading-relaxed whitespace-pre-wrap font-mono">
                  {msg.text}
                </span>
              </div>
            ))
          )}
        </div>

        {/* Input Area */}
        <div className="p-4 bg-[#100e0a] border-t border-[#2c2618]">
          <form onSubmit={handleSendMessage} className="flex gap-2 border border-[#2c2618] rounded bg-[#0c0a08]">
            <span className="pl-3 py-2 text-[#e8b040] text-xs font-bold">&gt;</span>
            <input 
              type="text" 
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              placeholder="Enter a prompt..." 
              className="flex-1 bg-transparent px-2 py-2 text-xs text-[#e0d8c4] focus:outline-none font-mono"
              autoComplete="off"
            />
            <button type="submit" className="text-[#6a5c40] px-3 py-2 text-xs font-bold hover:text-[#e8b040] transition-colors">
              RUN
            </button>
          </form>
        </div>
      </div>
`;

const newContent = content.substring(0, startIndex) + replacement + content.substring(endIndex);

fs.writeFileSync('src/pages/index.tsx', newContent);
console.log("Replaced Right Sidebar Panel with Chatbox only");
