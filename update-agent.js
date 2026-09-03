const fs = require('fs');
let content = fs.readFileSync('src/pages/index.tsx', 'utf8');

// 1. Update Agent interface
content = content.replace(
  "status: 'idle' | 'working' | 'lead';",
  "status: 'idle' | 'working' | 'wandering' | 'lead';"
);

// 2. Change initial status to idle
content = content.replace(
  "status: 'working', skin: '#e8b98a'",
  "status: 'idle', skin: '#e8b98a'"
);

// 3. Inject agentPositionsRef
const searchRef = `  const PixelOfficeCanvas = ({ agents }: { agents: Agent[] }) => {
    const agentsRef = useRef(agents);`;

const replaceRef = `  const PixelOfficeCanvas = ({ agents }: { agents: Agent[] }) => {
    const agentsRef = useRef(agents);
    const agentPositionsRef = useRef<Record<string, {x: number, y: number}>>({});`;

content = content.replace(searchRef, replaceRef);

// 4. Update the drawing loop for agents
const searchLoopStart = `// Draw animated agent sprites (pixel-art avatars)`;
const searchLoopEnd = `const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95);`;

const startIndex = content.indexOf(searchLoopStart);
const endIndex = content.indexOf(searchLoopEnd);

if (startIndex === -1 || endIndex === -1) {
  console.log("Could not find loop bounds");
  process.exit(1);
}

const replacementLoop = `// Draw animated agent sprites (pixel-art avatars)
        agentsRef.current.forEach((agent, idx) => {
          let targetX = 0;
          let targetY = 0;
          
          if (agent.status === 'idle') {
            // Relaxing area (Top Right Room)
            targetX = roomTopRight.x + 80;
            targetY = roomTopRight.y + 60;
          } else if (agent.status === 'working') {
            // Computer desk (Top Left Room)
            targetX = roomTopLeft.x + 100;
            targetY = roomTopLeft.y + 60;
          } else if (agent.status === 'wandering') {
            // Wandering around (Bottom Right Room/Hallway)
            targetX = roomBotRight.x + 60 + Math.cos(t * 0.0005 + agent.seed) * 30;
            targetY = roomBotRight.y + 60 + Math.sin(t * 0.0007 + agent.seed) * 20;
          } else {
            targetX = roomBotLeft.x + 100;
            targetY = roomBotLeft.y + 60;
          }
          
          let pos = agentPositionsRef.current[agent.id];
          if (!pos) {
            pos = { x: targetX, y: targetY };
            agentPositionsRef.current[agent.id] = pos;
          }
          
          // Smooth interpolation
          pos.x += (targetX - pos.x) * 0.05;
          pos.y += (targetY - pos.y) * 0.05;
          
          const isMoving = Math.abs(targetX - pos.x) > 2 || Math.abs(targetY - pos.y) > 2;
          
          // Floating animation offset
          const floatY = Math.sin(t * 0.004 + (agent.seed || idx)) * 0.6;
          const bobPhase = (t || 0) * (isMoving ? 0.012 : 0.004) + (agent.seed || idx);
          
          // Draw pixel-art avatar
          drawAvatarTop(pos.x, pos.y + floatY, agent, bobPhase);
          
          // Draw name tag with status color
          drawAgentTag(pos.x, pos.y - 10 + floatY, agent.name, agent.status);
        });

        `;

content = content.substring(0, startIndex) + replacementLoop + content.substring(endIndex);

fs.writeFileSync('src/pages/index.tsx', content);
console.log("Updated agent logic");
