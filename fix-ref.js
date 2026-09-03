const fs = require('fs');
let content = fs.readFileSync('src/pages/index.tsx', 'utf8');

const mcHook = `  const chatEndRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [sessions, isChatExpanded]);`;

content = content.replace(mcHook, '');

const ovHook = `}) => {
  const chatEndRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isChatExpanded]);`;

content = content.replace('}) => {', ovHook);

fs.writeFileSync('src/pages/index.tsx', content);
console.log('Fixed chatEndRef scope');
