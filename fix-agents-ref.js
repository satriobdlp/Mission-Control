const fs = require('fs');
let content = fs.readFileSync('src/pages/index.tsx', 'utf8');

// Replace agents with agentsRef
const search = `  const PixelOfficeCanvas = ({ agents }: { agents: Agent[] }) => {
    const frameIdRef = useRef<number>(0);
    useEffect(() => {`;

const replace = `  const PixelOfficeCanvas = ({ agents }: { agents: Agent[] }) => {
    const agentsRef = useRef(agents);
    useEffect(() => {
      agentsRef.current = agents;
    }, [agents]);

    const frameIdRef = useRef<number>(0);
    useEffect(() => {`;

content = content.replace(search, replace);

// Now in frame, change `agents.forEach` to `agentsRef.current.forEach`
content = content.replace(/agents\.forEach\(\(agent, idx\) => \{/g, `agentsRef.current.forEach((agent, idx) => {`);

fs.writeFileSync('src/pages/index.tsx', content);
console.log("Fixed agents dependency in canvas");
