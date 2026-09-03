const fs = require('fs');
let content = fs.readFileSync('src/pages/index.tsx', 'utf8');

const searchTopLeft = `      function drawDevRoomTopLeft(t: number) {
        const r = roomTopLeft;
        const desks = [
          { x: r.x + 20, y: r.y + 20, facing: 'down' },
          { x: r.x + 90, y: r.y + 20, facing: 'down' },
          { x: r.x + 20, y: r.y + 70, facing: 'up' },
          { x: r.x + 90, y: r.y + 70, facing: 'up' },
        ];
        desks.forEach((d, i) => {
          drawDesk(d.x, d.y, d.facing as 'down' | 'up');
          drawMonitorGlow(d.x, d.y, t * 0.006 + i);
        });
        drawPlant(r.x + 5, r.y + 5);
        drawPlant(r.x + 155, r.y + 90);
        drawPainting(r.x + 140, r.y + 10, 18, 14, PAL.painting1);
      }`;

const replaceTopLeft = `      function drawDevRoomTopLeft(t: number) {
        const r = roomTopLeft;
        const desks = [
          { x: r.x + 30, y: r.y + 30, facing: 'down' },
          { x: r.x + 110, y: r.y + 30, facing: 'down' }
        ];
        desks.forEach((d, i) => {
          drawDesk(d.x, d.y, d.facing as 'down' | 'up');
          drawMonitorGlow(d.x, d.y, t * 0.006 + i);
        });
        drawCabinet(r.x + 140, r.y + 80, 24, 30);
        drawPlant(r.x + 5, r.y + 5);
        drawPlant(r.x + 155, r.y + 90);
        drawPainting(r.x + 140, r.y + 10, 18, 14, PAL.painting1);
      }`;

content = content.replace(searchTopLeft, replaceTopLeft);

const searchTopRight = `      function drawLoungeTopRight(t: number) {
        const r = roomTopRight;
        drawRug(r.x + 30, r.y + 20, 100, 70, PAL.rugRed1, PAL.rugRed2);
        drawCouchH(r.x + 50, r.y + 26, 60, 'down');
        drawCouchH(r.x + 50, r.y + 70, 60, 'up');
        drawCoffeeTable(r.x + 64, r.y + 48, 32, 18);
        drawPlant(r.x + 5, r.y + 5);
        drawPlant(r.x + 150, r.y + 5);
      }`;

const replaceTopRight = `      function drawLoungeTopRight(t: number) {
        const r = roomTopRight;
        drawRug(r.x + 30, r.y + 20, 100, 70, PAL.rugRed1, PAL.rugRed2);
        drawCouchH(r.x + 50, r.y + 26, 60, 'down');
        drawCouchH(r.x + 50, r.y + 70, 60, 'up');
        drawCouchV(r.x + 35, r.y + 35, 40);
        drawCoffeeTable(r.x + 64, r.y + 48, 32, 18);
        drawPlant(r.x + 5, r.y + 5);
        drawPlant(r.x + 150, r.y + 5);
      }`;

content = content.replace(searchTopRight, replaceTopRight);

const searchBotLeft = `      function drawDevRoomBotLeft(t: number) {
        const r = roomBotLeft;
        const desks = [
          { x: r.x + 20, y: r.y + 20, facing: 'down' },
          { x: r.x + 90, y: r.y + 20, facing: 'down' },
          { x: r.x + 20, y: r.y + 70, facing: 'up' },
          { x: r.x + 90, y: r.y + 70, facing: 'up' },
        ];
        desks.forEach((d, i) => {
          drawDesk(d.x, d.y, d.facing as 'down' | 'up');
          drawMonitorGlow(d.x, d.y, t * 0.006 + i + 4);
        });
        drawPlant(r.x + 5, r.y + 5);
        drawPainting(r.x + 140, r.y + 10, 18, 14, PAL.painting1);
      }`;

const replaceBotLeft = `      function drawDevRoomBotLeft(t: number) {
        const r = roomBotLeft;
        const desks = [
          { x: r.x + 30, y: r.y + 20, facing: 'down' },
          { x: r.x + 90, y: r.y + 20, facing: 'down' },
          { x: r.x + 30, y: r.y + 65, facing: 'up' },
          { x: r.x + 90, y: r.y + 65, facing: 'up' },
          { x: r.x + 30, y: r.y + 110, facing: 'up' },
          { x: r.x + 90, y: r.y + 110, facing: 'up' }
        ];
        desks.forEach((d, i) => {
          drawDesk(d.x, d.y, d.facing as 'down' | 'up');
          drawMonitorGlow(d.x, d.y, t * 0.006 + i + 4);
        });
        drawPlant(r.x + 5, r.y + 5);
        drawPainting(r.x + 140, r.y + 10, 18, 14, PAL.painting1);
      }`;

content = content.replace(searchBotLeft, replaceBotLeft);

const searchBotRight = `      function drawRelaxRoomBotRight(t: number) {
        const r = roomBotRight;
        const desks = [
          { x: r.x + 50, y: r.y + 20, facing: 'down' },
          { x: r.x + 50, y: r.y + 70, facing: 'up' },
        ];
        desks.forEach((d, i) => {
          drawDesk(d.x, d.y, d.facing as 'down' | 'up');
          drawMonitorGlow(d.x, d.y, t * 0.006 + i + 8);
        });
        drawVending(r.x + r.w - 26, r.y + 8);
        drawPlant(r.x + r.w - 24, r.y + 96);
      }`;

const replaceBotRight = `      function drawRelaxRoomBotRight(t: number) {
        const r = roomBotRight;
        drawVending(r.x + 20, r.y + 10);
        drawVending(r.x + 44, r.y + 10);
        
        // Big dining table
        drawCoffeeTable(r.x + 50, r.y + 50, 80, 24);
        
        drawPlant(r.x + r.w - 24, r.y + 10);
        drawPlant(r.x + r.w - 24, r.y + 96);
        drawPainting(r.x + 140, r.y + 10, 18, 14, PAL.painting1);
      }`;

content = content.replace(searchBotRight, replaceBotRight);

const searchAgentTarget = `          if (agent.status === 'idle') {
            targetX = roomTopRight.x + 80;
            targetY = roomTopRight.y + 60;
          } else if (agent.status === 'working') {
            targetX = roomTopLeft.x + 100;
            targetY = roomTopLeft.y + 60;
          } else if (agent.status === 'wandering') {
            targetX = roomBotRight.x + 60 + Math.cos(t * 0.0005 + (agent.seed || idx)) * 30;
            targetY = roomBotRight.y + 60 + Math.sin(t * 0.0007 + (agent.seed || idx)) * 20;
          } else {
            targetX = roomBotLeft.x + 100;
            targetY = roomBotLeft.y + 60;
          }`;

const replaceAgentTarget = `          if (agent.status === 'idle') {
            targetX = roomTopRight.x + 80;
            targetY = roomTopRight.y + 60;
          } else if (agent.status === 'working') {
            targetX = roomTopLeft.x + 30 + 16;
            targetY = roomTopLeft.y + 30 + 22;
          } else if (agent.status === 'wandering') {
            targetX = roomBotRight.x + 60 + Math.cos(t * 0.0005 + (agent.seed || idx)) * 30;
            targetY = roomBotRight.y + 60 + Math.sin(t * 0.0007 + (agent.seed || idx)) * 20;
          } else {
            targetX = roomBotLeft.x + 30 + 16;
            targetY = roomBotLeft.y + 20 + 22;
          }`;

content = content.replace(searchAgentTarget, replaceAgentTarget);

fs.writeFileSync('src/pages/index.tsx', content);
console.log("Updated floorplan");
