const fs = require('fs');
let content = fs.readFileSync('src/pages/index.tsx', 'utf8');

const agentPaneOld = `function AgentPane({ agentName, messages }: { agentName: string, messages: any[] }) {
    const endRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);`;

const agentPaneNew = `function AgentPane({ agentName, messages }: { agentName: string, messages: any[] }) {
    const endRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (!containerRef.current) return;
        const { scrollHeight, scrollTop, clientHeight } = containerRef.current;
        if (scrollHeight - scrollTop <= clientHeight + 150) {
            endRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);`;

content = content.replace(agentPaneOld, agentPaneNew);

const agentPaneContainerOld = `<div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 custom-scrollbar">`;
content = content.replace(agentPaneContainerOld, `<div ref={containerRef} className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 custom-scrollbar">`);

const officeViewOld = `  const chatEndRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isChatExpanded]);`;

const officeViewNew = `  const chatEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!chatContainerRef.current) return;
    const { scrollHeight, scrollTop, clientHeight } = chatContainerRef.current;
    if (scrollHeight - scrollTop <= clientHeight + 150) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isChatExpanded]);`;

content = content.replace(officeViewOld, officeViewNew);

const officeContainerOld = `        ) : (
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 custom-scrollbar">`;
const officeContainerNew = `        ) : (
          <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 custom-scrollbar">`;

content = content.replace(officeContainerOld, officeContainerNew);

fs.writeFileSync('src/pages/index.tsx', content);
console.log('Fixed scroll hijacking');
