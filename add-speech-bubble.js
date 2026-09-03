const fs = require('fs');
let content = fs.readFileSync('src/pages/index.tsx', 'utf8');

// 1. Add currentMessage to Agent interface
content = content.replace(
  "status: 'idle' | 'working' | 'wandering' | 'lead';",
  "status: 'idle' | 'working' | 'wandering' | 'lead';\n  currentMessage?: string;"
);

// 2. Add drawSpeechBubble function inside PixelOfficeCanvas
const searchBubbleLocation = `      function drawAgentTag(x: number, y: number, name: string, status: string) {`;
const insertBubble = `      function drawSpeechBubble(x: number, y: number, text: string) {
        let display = text.length > 22 ? text.substring(0, 20) + "..." : text;
        ctx.font = 'bold 7px monospace';
        const tw = ctx.measureText(display).width;
        const w = tw + 8;
        const h = 14;
        const bx = x - w/2;
        const by = y - h - 16;

        // border
        ctx.fillStyle = '#2c2618';
        ctx.fillRect(bx-1, by-1, w+2, h+2);
        
        // body
        ctx.fillStyle = '#e0d8c4';
        ctx.fillRect(bx, by, w, h);
        
        // tail border
        ctx.fillStyle = '#2c2618';
        ctx.beginPath();
        ctx.moveTo(x - 4, by + h);
        ctx.lineTo(x + 4, by + h);
        ctx.lineTo(x, by + h + 5);
        ctx.fill();
        
        // tail body
        ctx.fillStyle = '#e0d8c4';
        ctx.beginPath();
        ctx.moveTo(x - 2, by + h);
        ctx.lineTo(x + 2, by + h);
        ctx.lineTo(x, by + h + 3);
        ctx.fill();
        
        ctx.fillStyle = '#0c0a08';
        ctx.textBaseline = 'middle';
        ctx.fillText(display, bx + 4, by + h/2 + 1);
      }

      function drawAgentTag(x: number, y: number, name: string, status: string) {`;

content = content.replace(searchBubbleLocation, insertBubble);

// 3. Call drawSpeechBubble in the render loop
const searchDrawCall = `// Draw name tag with status color
          drawAgentTag(pos.x, pos.y - 10 + floatY, agent.name, agent.status);`;

const insertDrawCall = `// Draw name tag with status color
          drawAgentTag(pos.x, pos.y - 10 + floatY, agent.name, agent.status);
          
          if (agent.currentMessage) {
            drawSpeechBubble(pos.x, pos.y + floatY, agent.currentMessage);
          }`;

content = content.replace(searchDrawCall, insertDrawCall);

fs.writeFileSync('src/pages/index.tsx', content);
console.log("Updated index.tsx with speech bubbles");
