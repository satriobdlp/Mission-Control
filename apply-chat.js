const fs = require('fs');
let code = fs.readFileSync('src/pages/index.tsx', 'utf8');

const staticChat = `<div className="bg-[#1c1a25] border border-[#2a2735] rounded p-3 text-xs text-[#e0d8c4] leading-relaxed mb-3">
                What would you like to build? If you already have even a rough idea, give me the one-line version and I'll turn it into a clear creative/product plan for a working prototype.
              </div>`;

const dynamicChat = `<div className="bg-[#0c0a08] border border-[#2c2618] rounded p-3 text-xs text-[#e0d8c4] leading-relaxed mb-3 flex flex-col gap-3 max-h-64 overflow-y-auto">
                {messages.map((msg, idx) => (
                  <div key={idx} className="flex flex-col">
                    <span className="font-bold text-[#e8b040] mb-1">{msg.sender} <span className="text-[#6a5c40] font-normal text-[9px] ml-1">{msg.time}</span></span>
                    <span className="whitespace-pre-wrap">{msg.text}</span>
                  </div>
                ))}
              </div>`;

code = code.replace(staticChat, dynamicChat);

// Fix remaining static colors in the chat section
code = code.replace(/bg-\[#151722\]/g, 'bg-[#181410]');
code = code.replace(/border-\[#2b2b40\]/g, 'border-[#2c2618]');
code = code.replace(/border-\[#2a2735\]/g, 'border-[#2c2618]');
code = code.replace(/bg-\[#121017\]/g, 'bg-[#100e0a]');
code = code.replace(/text-\[#7d81a1\]/g, 'text-[#6a5c40]');
code = code.replace(/text-blue-400/g, 'text-[#6498b8]');

fs.writeFileSync('src/pages/index.tsx', code);
console.log("Done");
