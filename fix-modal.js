const fs = require('fs');
let content = fs.readFileSync('src/pages/index.tsx', 'utf8');

const modalHook = `const TaskDetailModal = ({ task, onClose, moveTask }: { task: Task; onClose: () => void; moveTask: (id: string, s: Task['status']) => void }) => {
  const chatEndRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isChatExpanded]);`;

const modalFix = `const TaskDetailModal = ({ task, onClose, moveTask }: { task: Task; onClose: () => void; moveTask: (id: string, s: Task['status']) => void }) => {`;

content = content.replace(modalHook, modalFix);

const officeDef = `  setIsChatExpanded: React.Dispatch<React.SetStateAction<boolean>>;
}) => {`;

const officeHook = `  setIsChatExpanded: React.Dispatch<React.SetStateAction<boolean>>;
}) => {
  const chatEndRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isChatExpanded]);`;

content = content.replace(officeDef, officeHook);
fs.writeFileSync('src/pages/index.tsx', content);
console.log('Fixed chatEndRef scope');
