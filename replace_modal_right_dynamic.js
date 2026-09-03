const fs = require('fs');
const content = fs.readFileSync('src/pages/index.tsx', 'utf8');

const startStr = '{/* Activity Right Column */}';
const endStr = '{/* Comment Input */}';
const start = content.indexOf(startStr);
const end = content.indexOf(endStr);

const oldBlock = content.substring(start, end);

const newBlock = `{/* Activity Right Column */}
          <div className="flex-[2] bg-[#0f0d09] p-8 flex flex-col relative min-h-[400px]">
            
            {/* Activity Section */}
            <h3 className="text-[10px] font-bold text-[#6a5c40] tracking-widest uppercase mb-4">Activity</h3>
            
            <div className="h-[92px] overflow-y-auto flex flex-col gap-4 custom-scrollbar pr-2">
              <div>
                <p className="text-[#c4b894] text-sm mb-1 font-mono">Ticket created from Office chat</p>
                <p className="text-[10px] text-[#6a5c40] font-mono">{new Date(task.createdAt || Date.now()).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: 'numeric' })}</p>
              </div>
              {task.activities && task.activities.map((act, idx) => (
                <div key={idx}>
                  <p className="text-[#c4b894] text-sm mb-1 font-mono">{act.text}</p>
                  <p className="text-[10px] text-[#6a5c40] font-mono">{new Date(act.timestamp).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: 'numeric' })}</p>
                </div>
              ))}
            </div>

            <div className="w-full border-t border-dashed border-[#2c2618] my-6"></div>

            {/* Comments Section */}
            <h3 className="text-[10px] font-bold text-[#6a5c40] tracking-widest uppercase mb-4">Comments</h3>
            
            {/* Comments List */}
            <div className="h-[104px] overflow-y-auto flex flex-col gap-5 custom-scrollbar pr-2">
               {(!task.comments || task.comments.length === 0) ? (
                 <div className="text-xs text-[#6a5c40] italic font-mono">No comments yet.</div>
               ) : (
                 task.comments.map((comment, idx) => (
                   <div key={idx} className="flex items-start space-x-3">
                     <div className="w-8 h-8 rounded-full border border-[#2c2618] flex items-center justify-center text-[10px] font-bold text-[#e0d8c4] bg-[#1a1610] flex-shrink-0 mt-0.5 uppercase">
                       {comment.author.substring(0, 2)}
                     </div>
                     <div>
                       <p className="text-sm font-mono"><span className="font-bold text-[#e0d8c4] mr-2">{comment.author}</span><span className="text-[#c4b894]">{comment.text}</span></p>
                       <p className="text-[10px] text-[#6a5c40] font-mono mt-1">{new Date(comment.timestamp).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: 'numeric' })}</p>
                     </div>
                   </div>
                 ))
               )}
            </div>

            `;

const newContent = content.replace(oldBlock, newBlock);
fs.writeFileSync('src/pages/index.tsx', newContent);
console.log('Replaced right column with dynamic lists');
