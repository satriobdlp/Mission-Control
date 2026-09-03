const fs = require('fs');
let content = fs.readFileSync('src/pages/index.tsx', 'utf8');

const searchBotLeft = `      function drawDevRoomBotLeft(t: number) {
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
          drawMonitorGlow(d.x, d.y, t * 0.006 + i + 4, d.facing as 'down' | 'up');
        });
        drawPlant(r.x + 5, r.y + 5);
        drawPainting(r.x + 140, r.y + 10, 18, 14, PAL.painting1);
      }`;

const replaceBotLeft = `      function drawDevRoomBotLeft(t: number) {
        const r = roomBotLeft;
        const desks = [
          { x: r.x + 16, y: r.y + 24, facing: 'down' },
          { x: r.x + 68, y: r.y + 24, facing: 'down' },
          { x: r.x + 120, y: r.y + 24, facing: 'down' },
          { x: r.x + 16, y: r.y + 80, facing: 'down' },
          { x: r.x + 68, y: r.y + 80, facing: 'down' },
          { x: r.x + 120, y: r.y + 80, facing: 'down' }
        ];
        desks.forEach((d, i) => {
          drawDesk(d.x, d.y, d.facing as 'down' | 'up');
          drawMonitorGlow(d.x, d.y, t * 0.006 + i + 4, d.facing as 'down' | 'up');
        });
        drawPlant(r.x + 5, r.y + 110);
      }`;

content = content.replace(searchBotLeft, replaceBotLeft);

fs.writeFileSync('src/pages/index.tsx', content);
console.log("Updated bottom left room");
