const fs = require('fs');
let content = fs.readFileSync('src/pages/index.tsx', 'utf8');

const searchDesk = `      function drawDesk(x: number, y: number, facing: 'down' | 'up') {
        rect(x, y, 32, 18, PAL.wood);
        rect(x, y + 14, 32, 4, PAL.woodDark);
        rect(x + 11, y - 6, 10, 8, PAL.monitorBody);
        rect(x + 12, y - 5, 8, 6, PAL.monitorScreen);
        rect(x + 9, y + 3, 14, 4, '#3a3a44');
        const chairY = facing === 'down' ? y + 22 : y - 14;
        rect(x + 9, chairY, 14, 10, PAL.chair);
      }`;

const replaceDesk = `      function drawDesk(x: number, y: number, facing: 'down' | 'up') {
        const w = 44;
        const h = 20;
        const outline = '#2b211d';
        const woodTop = '#c68d72';
        const woodFront = '#9e624b';
        const woodDrawers = '#ad725c';
        const woodDrawersFront = '#8c503b';
        const monitorBody = '#dcd4c7';
        const screen = '#262829';
        const screenLight = '#3b3f42';
        
        if (facing === 'down') {
          // Desk Legs (back)
          rect(x + 2, y + 15, 4, 10, outline);
          rect(x + 3, y + 15, 2, 9, woodFront);
          
          // Drawers (right side)
          rect(x + 30, y + 15, 12, 14, outline);
          rect(x + 31, y + 15, 10, 13, woodDrawersFront);
          rect(x + 32, y + 17, 8, 4, woodDrawers);
          rect(x + 32, y + 23, 8, 4, woodDrawers);
          rect(x + 35, y + 18, 2, 1, outline);
          rect(x + 35, y + 24, 2, 1, outline);
          
          // Desk Legs (front left)
          rect(x + 2, y + 15, 4, 14, outline);
          rect(x + 3, y + 15, 2, 13, woodFront);
          
          // Desk Top
          rect(x, y, w, h, outline);
          rect(x + 1, y + 1, w - 2, h - 4, woodTop);
          rect(x + 1, y + h - 3, w - 2, 2, woodFront);
          
          // Monitor Base
          rect(x + 16, y - 2, 12, 6, outline);
          rect(x + 17, y - 2, 10, 5, monitorBody);
          
          // Monitor Body
          rect(x + 13, y - 16, 18, 16, outline);
          rect(x + 14, y - 15, 16, 14, monitorBody);
          
          // Monitor Screen
          rect(x + 15, y - 13, 14, 10, outline);
          rect(x + 16, y - 12, 12, 8, screen);
          rect(x + 17, y - 10, 2, 1, screenLight);
          rect(x + 17, y - 8, 4, 1, screenLight);
          
          // Keyboard
          rect(x + 11, y + 6, 20, 6, outline);
          rect(x + 12, y + 7, 18, 4, monitorBody);
          for (let i = 0; i < 5; i++) {
            rect(x + 14 + i * 3, y + 8, 2, 1, '#a89f91');
            rect(x + 13 + i * 3, y + 9, 2, 1, '#a89f91');
          }
          
          // Mouse
          rect(x + 34, y + 7, 4, 5, outline);
          rect(x + 35, y + 8, 2, 3, monitorBody);
          rect(x + 35, y + 6, 1, 1, outline);
          rect(x + 33, y + 5, 2, 1, outline);
          
          // Stool
          const sy = y + 24;
          const sx = x + 15;
          rect(sx + 2, sy + 6, 3, 7, outline);
          rect(sx + 9, sy + 6, 3, 7, outline);
          rect(sx + 3, sy + 6, 1, 6, '#7a422d');
          rect(sx + 10, sy + 6, 1, 6, '#7a422d');
          rect(sx + 3, sy + 10, 8, 2, outline);
          rect(sx + 4, sy + 10, 6, 1, '#7a422d');
          rect(sx, sy, 14, 7, outline);
          rect(sx + 1, sy + 1, 12, 5, woodTop);
          rect(sx + 1, sy + 4, 12, 2, woodFront);
        } else {
          // Facing up
          const sy = y - 12;
          const sx = x + 15;
          rect(sx + 2, sy + 6, 3, 7, outline);
          rect(sx + 9, sy + 6, 3, 7, outline);
          rect(sx + 3, sy + 6, 1, 6, '#7a422d');
          rect(sx + 10, sy + 6, 1, 6, '#7a422d');
          rect(sx + 3, sy + 10, 8, 2, outline);
          rect(sx + 4, sy + 10, 6, 1, '#7a422d');
          rect(sx, sy, 14, 7, outline);
          rect(sx + 1, sy + 1, 12, 5, woodTop);
          rect(sx + 1, sy + 4, 12, 2, woodFront);
          
          // Desk Legs
          rect(x + 2, y + h, 4, 12, outline);
          rect(x + 3, y + h, 2, 11, woodFront);
          rect(x + w - 6, y + h, 4, 12, outline);
          rect(x + w - 5, y + h, 2, 11, woodFront);
          
          // Desk Top
          rect(x, y, w, h, outline);
          rect(x + 1, y + 1, w - 2, h - 4, woodTop);
          rect(x + 1, y + h - 3, w - 2, 2, woodFront);
          
          // Back of Monitor Base
          rect(x + 16, y + 4, 12, 6, outline);
          rect(x + 17, y + 5, 10, 4, monitorBody);
          
          // Back of Monitor Body
          rect(x + 13, y - 8, 18, 16, outline);
          rect(x + 14, y - 7, 16, 14, monitorBody);
        }
      }`;
content = content.replace(searchDesk, replaceDesk);

const searchGlow = `      function drawMonitorGlow(x: number, y: number, phase: number) {
        const g = 0.6 + 0.4 * Math.sin(phase);
        ctx.globalAlpha = g;
        rect(x + 12, y - 5, 8, 1, '#ffffff');
        ctx.globalAlpha = 1;
      }`;
const replaceGlow = `      function drawMonitorGlow(x: number, y: number, phase: number, facing: 'down' | 'up') {
        if (facing === 'up') return;
        const g = 0.3 + 0.5 * Math.sin(phase);
        ctx.globalAlpha = g;
        rect(x + 16, y - 12, 12, 8, '#5c646b'); 
        ctx.globalAlpha = 1;
      }`;
content = content.replace(searchGlow, replaceGlow);

// Replace glow calls
content = content.replace(
  `drawMonitorGlow(d.x, d.y, t * 0.006 + i);`,
  `drawMonitorGlow(d.x, d.y, t * 0.006 + i, d.facing as 'down' | 'up');`
);
content = content.replace(
  `drawMonitorGlow(d.x, d.y, t * 0.006 + i + 4);`,
  `drawMonitorGlow(d.x, d.y, t * 0.006 + i + 4, d.facing as 'down' | 'up');`
);

fs.writeFileSync('src/pages/index.tsx', content);
console.log("Updated desk and monitor glow");
