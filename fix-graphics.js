const fs = require('fs');
let content = fs.readFileSync('src/pages/index.tsx', 'utf8');

// 1. Update Canvas JSX
content = content.replace(
  '<canvas id="office-canvas" width={400} height={300} className="w-full h-full object-contain" />',
  '<canvas id="office-canvas" width={1600} height={1200} className="w-full h-full object-contain" />'
);

// 2. Setup high-res scaling in useEffect
const searchCanvasInit = `      ctx.imageSmoothingEnabled = false;
      const W = canvas.width, H = canvas.height;`;

const replaceCanvasInit = `      
      const SCALE = 4;
      const W = canvas.width / SCALE, H = canvas.height / SCALE;
      ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      ctx.imageSmoothingEnabled = false;
      
      function drawText(text: string, x: number, y: number, size: number, color: string, align: 'left'|'center' = 'left') {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.font = \`bold \${size * SCALE}px monospace\`;
        ctx.fillStyle = color;
        ctx.textAlign = align;
        ctx.textBaseline = 'middle';
        ctx.fillText(text, x * SCALE, y * SCALE);
        ctx.restore();
      }
      function measureTextWidth(text: string, size: number) {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.font = \`bold \${size * SCALE}px monospace\`;
        const w = ctx.measureText(text).width / SCALE;
        ctx.restore();
        return w;
      }`;

content = content.replace(searchCanvasInit, replaceCanvasInit);

// 3. Rewrite drawAgentTag
const searchAgentTag = `      function drawAgentTag(x: number, y: number, name: string, status: string) {
        ctx.font = 'bold 7px monospace';
        ctx.textBaseline = 'alphabetic';
        const statusColor = status === 'working' ? '#5b8dd9' : status === 'lead' ? '#d9a95b' : '#6bbf6b';
        const w = Math.max(24, ctx.measureText(name).width + 10);
        rect(x - w / 2, y - 8, w, 8, '#1c1830');
        rect(x - w / 2, y - 8, 3, 8, statusColor);
        ctx.fillStyle = '#f4ecff';
        ctx.fillText(name, Math.round(x - w / 2 + 6), Math.round(y - 2));
      }`;

const replaceAgentTag = `      function drawAgentTag(x: number, y: number, name: string, status: string) {
        const statusColor = status === 'working' ? '#5b8dd9' : status === 'lead' ? '#d9a95b' : '#6bbf6b';
        const w = Math.max(24, measureTextWidth(name, 7) + 10);
        rect(x - w / 2, y - 10, w, 10, '#1c1830');
        rect(x - w / 2, y - 10, 3, 10, statusColor);
        drawText(name, x - w / 2 + 6, y - 5, 7, '#f4ecff');
      }`;

content = content.replace(searchAgentTag, replaceAgentTag);

// 4. Rewrite drawSpeechBubble
const searchBubble = `      function drawSpeechBubble(x: number, y: number, text: string) {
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
      }`;

const replaceBubble = `      function drawSpeechBubble(x: number, y: number, text: string) {
        let display = text.length > 22 ? text.substring(0, 20) + "..." : text;
        const tw = measureTextWidth(display, 7);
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
        
        drawText(display, x, by + h/2 + 0.5, 7, '#0c0a08', 'center');
      }`;

content = content.replace(searchBubble, replaceBubble);

// 5. Add pathfinding logic and replace agent loop
const getNextWaypointStr = `
      function getNextWaypoint(px: number, py: number, tx: number, ty: number) {
        const startTL = px < 202 && py < 146;
        const startTR = px >= 202 && py < 146;
        const startBL = px < 202 && py >= 146;
        const startBR = px >= 202 && py >= 146;

        const targetTL = tx < 202 && ty < 146;
        const targetTR = tx >= 202 && ty < 146;
        const targetBL = tx < 202 && ty >= 146;
        const targetBR = tx >= 202 && ty >= 146;

        if (startTL) {
          if (targetTR) return { x: 202, y: 80 };
          if (targetBL) return { x: 75, y: 146 };
          if (targetBR) return { x: 202, y: 80 }; 
        }
        if (startTR) {
          if (targetTL) return { x: 202, y: 80 };
          if (targetBL) return { x: 245, y: 146 };
          if (targetBR) return { x: 245, y: 146 };
        }
        if (startBL) {
          if (targetTL) return { x: 75, y: 146 };
          if (targetTR) return { x: 202, y: 220 };
          if (targetBR) return { x: 202, y: 220 };
        }
        if (startBR) {
          if (targetTL) return { x: 245, y: 146 };
          if (targetTR) return { x: 245, y: 146 };
          if (targetBL) return { x: 202, y: 220 };
        }
        return { x: tx, y: ty };
      }
`;

const searchAgentLoop = `        // Draw animated agent sprites (pixel-art avatars)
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
          
          if (agent.currentMessage) {
            drawSpeechBubble(pos.x, pos.y + floatY, agent.currentMessage);
          }
        });`;

const replaceAgentLoop = `        // Draw animated agent sprites (pixel-art avatars)
        agentsRef.current.forEach((agent, idx) => {
          let targetX = 0;
          let targetY = 0;
          
          if (agent.status === 'idle') {
            targetX = roomTopRight.x + 80;
            targetY = roomTopRight.y + 60;
          } else if (agent.status === 'working') {
            targetX = roomTopLeft.x + 100;
            targetY = roomTopLeft.y + 60;
          } else if (agent.status === 'wandering') {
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
          
          // Determine next waypoint instead of going straight to target
          const wp = getNextWaypoint(pos.x, pos.y, targetX, targetY);
          
          // Move towards waypoint at a steady speed rather than purely interpolating
          // This makes the walking look more like a game character than a floating ghost
          const dx = wp.x - pos.x;
          const dy = wp.y - pos.y;
          const dist = Math.sqrt(dx*dx + dy*dy);
          
          const speed = 1.2;
          if (dist > speed) {
            pos.x += (dx / dist) * speed;
            pos.y += (dy / dist) * speed;
          } else {
            pos.x = wp.x;
            pos.y = wp.y;
          }
          
          const isMoving = dist > 1.0;
          
          const floatY = Math.sin(t * 0.004 + (agent.seed || idx)) * 0.6;
          const bobPhase = (t || 0) * (isMoving ? 0.012 : 0.004) + (agent.seed || idx);
          
          // Important: we need to reset transform before drawing avatars too?
          // No, pixel art should be drawn scaled. drawText already saves/restores.
          ctx.save();
          ctx.setTransform(4, 0, 0, 4, 0, 0);
          drawAvatarTop(pos.x, pos.y + floatY, agent, bobPhase);
          ctx.restore();
          
          drawAgentTag(pos.x, pos.y - 10 + floatY, agent.name, agent.status);
          
          if (agent.currentMessage) {
            drawSpeechBubble(pos.x, pos.y + floatY, agent.currentMessage);
          }
        });`;

content = content.replace(`      function frame(t: number) {`, getNextWaypointStr + `      function frame(t: number) {`);
content = content.replace(searchAgentLoop, replaceAgentLoop);

fs.writeFileSync('src/pages/index.tsx', content);
console.log("Updated canvas rendering for HD text and pathfinding");
