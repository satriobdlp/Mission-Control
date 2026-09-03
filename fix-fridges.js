const fs = require('fs');
let content = fs.readFileSync('src/pages/index.tsx', 'utf8');

const replace = `function drawRelaxRoomBotRight(t: number) {
          const r = roomBotRight;
          
          // Put one fridge to the left of the door (door starts at r.x + 34)
          drawVending(r.x + 10, r.y + 10);
          
          // Put the other fridge on the far right, next to the plant
          drawVending(r.x + 126, r.y + 10);
          
          // Big dining table
          drawCoffeeTable(r.x + 50, r.y + 50, 80, 24);
          
          drawPlant(r.x + r.w - 24, r.y + 10);
          drawPlant(r.x + r.w - 24, r.y + 96);
        }`;

content = content.replace(/function drawRelaxRoomBotRight[\s\S]*?drawPlant\(r.x \+ r.w - 24, r.y \+ 96\);\s*}/, replace);

fs.writeFileSync('src/pages/index.tsx', content);
console.log('Fixed fridges');
