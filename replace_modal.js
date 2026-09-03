const fs = require('fs');
let content = fs.readFileSync('src/pages/index.tsx', 'utf8');

const start = content.indexOf('const TaskDetailModal =');
const endString = 'const OfficeView = ({';
const end = content.indexOf(endString);

const oldBlock = content.substring(start, end);

const newBlock = `const TaskDetailModal = ({ task, onClose, moveTask }: { task: Task; onClose: () => void; moveTask: (id: string, s: Task['status']) => void }) => {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
      <div className="bg-[#0f0d09] border border-[#2c2618] rounded-xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
        
        {/* Header */}
        <div className="flex justify-between items-center px-8 py-4 border-b border-[#2c2618] bg-[#120f0b]">
          <div className="flex items-center space-x-3">
            <select 
              value={task.status} 
              onChange={(e) => moveTask(task.id, e.target.value as Task['status'])}
              className="bg-[#1a1610] border border-[#2c2618] text-xs font-bold uppercase tracking-wider text-[#e0d8c4] rounded px-3 py-1.5 outline-none hover:border-[#6a5c40] transition-colors cursor-pointer"
            >
              <option value="recurring">Recurring</option>
              <option value="backlog">Backlog</option>
              <option value="in-progress">In Progress</option>
              <option value="review">Review</option>
              <option value="done">Done</option>
            </select>
          </div>
          <div className="flex items-center space-x-6">
            <button className="text-[#c85a4a] hover:text-[#e07a6a] text-sm font-medium transition-colors underline decoration-[#c85a4a]/50 underline-offset-4">
              Remove ticket
            </button>
            <button onClick={onClose} className="text-[#c4b894] hover:text-[#e0d8c4] transition-colors text-xl font-light">✕</button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto flex flex-col md:flex-row">
          
          {/* Main Left Column */}
          <div className="flex-[3] p-10 border-b md:border-b-0 md:border-r border-[#2c2618] bg-[#0a0806]">
            
            {/* Top row: dot, ID */}
            <div className="flex items-center space-x-3 mb-4">
               <div className="w-5 h-5 rounded-full border-2 border-[#e0d8c4] flex-shrink-0"></div>
               <span className="font-mono text-xs text-[#8c8266]">MC-{task.id.slice(-4)}</span>
            </div>
            
            {/* Title */}
            <h2 className="text-3xl font-bold text-[#e0d8c4] leading-tight mb-8 tracking-tight">{task.title}</h2>
            
            {/* Description */}
            <div className="text-[#c4b894] text-base leading-relaxed font-mono whitespace-pre-wrap mb-12">
               {task.description || "No description provided."}
            </div>

            {/* Footer-ish Info */}
            <div className="flex items-center space-x-4 font-mono text-sm text-[#8c8266]">
               <span>Assigned to <span className="text-[#e0d8c4] border-b border-dashed border-[#6a5c40] pb-0.5">{task.assignee || 'Unassigned'}</span></span>
               <span>•</span>
               <span>Due <span className="text-[#e0d8c4] border-b border-dashed border-[#6a5c40] pb-0.5">{task.deadline ? new Date(task.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'No date'}</span></span>
            </div>
          </div>

          {/* Activity Right Column */}
          <div className="flex-[2] bg-[#0f0d09] p-8 flex flex-col relative min-h-[400px]">
            
            {/* Activity Section */}
            <h3 className="text-[10px] font-bold text-[#6a5c40] tracking-widest uppercase mb-4">Activity</h3>
            <div className="mb-8">
              <p className="text-[#c4b894] text-sm mb-1 font-mono">Ticket created from Office chat</p>
              <p className="text-[10px] text-[#6a5c40] font-mono">{new Date(task.createdAt || Date.now()).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: 'numeric' })}</p>
            </div>

            <div className="w-full border-t border-dashed border-[#2c2618] my-6"></div>

            {/* Comments Section */}
            <h3 className="text-[10px] font-bold text-[#6a5c40] tracking-widest uppercase mb-4">Comments</h3>
            
            {/* Comments List */}
            <div className="flex-1 overflow-y-auto flex flex-col gap-6 mb-4 custom-scrollbar">
               {task.assignee && (
                 <div className="flex items-start space-x-3">
                   <div className="w-8 h-8 rounded-full border border-[#2c2618] flex items-center justify-center text-[10px] font-bold text-[#e0d8c4] bg-[#1a1610] flex-shrink-0 mt-0.5">
                     {task.assignee}
                   </div>
                   <div>
                     <p className="text-sm font-mono"><span className="font-bold text-[#e0d8c4] mr-2">{task.assignee}</span><span className="text-[#c4b894]">Acknowledged. Standing by for instructions.</span></p>
                     <p className="text-[10px] text-[#6a5c40] font-mono mt-1">{new Date(task.createdAt || Date.now()).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: 'numeric' })}</p>
                   </div>
                 </div>
               )}
            </div>

            {/* Comment Input */}
            <div className="w-full border-t border-[#2c2618] pt-6 mt-auto">
               <textarea 
                  className="w-full bg-[#0a0806] border border-[#2c2618] rounded-sm p-4 text-sm text-[#e0d8c4] outline-none focus:border-[#6a5c40] transition-colors resize-none h-24 font-mono" 
                  placeholder="Write a comment..."
               ></textarea>
               <div className="flex justify-end mt-3">
                 <button className="bg-[#1a1610] hover:bg-[#2c2618] text-[#e8b040] px-6 py-2 text-xs font-bold tracking-wider transition-colors border border-[#2c2618]">POST</button>
               </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

`;

content = content.replace(oldBlock, newBlock);
fs.writeFileSync('src/pages/index.tsx', content);
console.log('TaskDetailModal replaced successfully');
