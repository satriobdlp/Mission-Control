const fs = require('fs');
let content = fs.readFileSync('src/pages/index.tsx', 'utf8');

const searchWP = `        function getNextWaypoint(px: number, py: number, tx: number, ty: number) {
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
        }`;

const replaceWP = `        function getNextWaypoint(px: number, py: number, tx: number, ty: number) {
          const startTL = px < 202 && py < 146;
          const startTR = px >= 202 && py < 146;
          const startBL = px < 202 && py >= 146;
          const startBR = px >= 202 && py >= 146;
  
          const targetTL = tx < 202 && ty < 146;
          const targetTR = tx >= 202 && ty < 146;
          const targetBL = tx < 202 && ty >= 146;
          const targetBR = tx >= 202 && ty >= 146;
  
          if (startTL) {
            if (targetTR) return { x: 204, y: 80 };
            if (targetBL) return { x: 75, y: 148 };
            if (targetBR) return { x: 204, y: 80 }; 
          }
          if (startTR) {
            if (targetTL) return { x: 200, y: 80 };
            if (targetBL) return { x: 245, y: 148 };
            if (targetBR) return { x: 245, y: 148 };
          }
          if (startBL) {
            if (targetTL) return { x: 75, y: 144 };
            if (targetTR) return { x: 204, y: 220 };
            if (targetBR) return { x: 204, y: 220 };
          }
          if (startBR) {
            if (targetTL) return { x: 245, y: 144 };
            if (targetTR) return { x: 245, y: 144 };
            if (targetBL) return { x: 200, y: 220 };
          }
          return { x: tx, y: ty };
        }`;

content = content.replace(searchWP, replaceWP);

const searchDrawAvatar = `      function drawAvatarTop(x: number, y: number, agent: Agent, bob: number) {
        const yy = y + Math.sin(bob) * 0.6;
        rect(x - 6, yy + 1, 12, 8, agent.shirt || '#e0674b');
        rect(x - 2, yy - 2, 4, 3, agent.skin || '#e8b98a');
        rect(x - 5, yy - 8, 10, 8, agent.skin || '#e8b98a');
        rect(x - 5, yy - 9, 10, 4, agent.hair || '#3a2a20');
        rect(x - 6, yy - 7, 2, 4, agent.hair || '#3a2a20');
        rect(x + 4, yy - 7, 2, 4, agent.hair || '#3a2a20');
      }`;

const replaceDrawAvatar = `      function drawAvatarTop(x: number, y: number, agent: Agent, bob: number, isMoving: boolean, t: number) {
        const yy = y + Math.sin(bob) * 0.6;
        rect(x - 6, yy + 1, 12, 8, agent.shirt || '#e0674b');
        rect(x - 2, yy - 2, 4, 3, agent.skin || '#e8b98a');
        rect(x - 5, yy - 8, 10, 8, agent.skin || '#e8b98a');
        rect(x - 5, yy - 9, 10, 4, agent.hair || '#3a2a20');
        rect(x - 6, yy - 7, 2, 4, agent.hair || '#3a2a20');
        rect(x + 4, yy - 7, 2, 4, agent.hair || '#3a2a20');
        
        if (agent.status === 'working' && !isMoving) {
           const time = t * 0.015;
           const h1 = Math.sin(time) * 1.5;
           const h2 = Math.cos(time * 1.2) * 1.5;
           rect(x - 3, yy - 14 + h1, 2, 2, agent.skin || '#e8b98a');
           rect(x + 1, yy - 14 + h2, 2, 2, agent.skin || '#e8b98a');
        }
      }`;

content = content.replace(searchDrawAvatar, replaceDrawAvatar);

const searchDrawCall = `          ctx.save();
          ctx.setTransform(4, 0, 0, 4, 0, 0);
          drawAvatarTop(pos.x, pos.y + floatY, agent, bobPhase);
          ctx.restore();`;

const replaceDrawCall = `          ctx.save();
          ctx.setTransform(4, 0, 0, 4, 0, 0);
          drawAvatarTop(pos.x, pos.y + floatY, agent, bobPhase, isMoving, t);
          ctx.restore();`;

content = content.replace(searchDrawCall, replaceDrawCall);

fs.writeFileSync('src/pages/index.tsx', content);
console.log("Updated waypoint logic and typing animation");
