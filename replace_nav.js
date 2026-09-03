const fs = require('fs');
const content = fs.readFileSync('src/pages/index.tsx', 'utf8');

const search = `        function getNextWaypoint(px: number, py: number, tx: number, ty: number) {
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

const replace = `        function getNextWaypoint(px: number, py: number, tx: number, ty: number) {
          const startTL = px < 202 && py < 146;
          const startTR = px >= 202 && py < 146;
          const startBL = px < 202 && py >= 146;
          const startBR = px >= 202 && py >= 146;
  
          const targetTL = tx < 202 && ty < 146;
          const targetTR = tx >= 202 && ty < 146;
          const targetBL = tx < 202 && ty >= 146;
          const targetBR = tx >= 202 && ty >= 146;
          
          let localTx = tx;
          let localTy = ty;
  
          if (startTL && !targetTL) {
            if (targetTR) { localTx = 204; localTy = 80; }
            if (targetBL) { localTx = 75; localTy = 148; }
            if (targetBR) { localTx = 204; localTy = 80; } 
          } else if (startTR && !targetTR) {
            if (targetTL) { localTx = 200; localTy = 80; }
            if (targetBL) { localTx = 245; localTy = 148; }
            if (targetBR) { localTx = 245; localTy = 148; }
          } else if (startBL && !targetBL) {
            if (targetTL) { localTx = 75; localTy = 144; }
            if (targetTR) { localTx = 204; localTy = 220; }
            if (targetBR) { localTx = 204; localTy = 220; }
          } else if (startBR && !targetBR) {
            if (targetTL) { localTx = 245; localTy = 144; }
            if (targetTR) { localTx = 245; localTy = 144; }
            if (targetBL) { localTx = 200; localTy = 220; }
          }
          
          if (startTL) {
             if (Math.abs(px - localTx) > 10) {
                if (py < 95) return { x: px, y: 100 };
                return { x: localTx, y: 100 };
             }
          }
          if (startTR) {
             if (px < 335 && localTx > 250) { 
                if (py < 115) return { x: px, y: 120 };
                return { x: 340, y: 120 };
             }
             if (px >= 335 && localTx < 300) { 
                if (py > localTy + 5 && Math.abs(px - localTx) > 10) return { x: 340, y: localTy };
             }
             if (px > 250 && localTx < 220) { 
                if (px < 335 && py < 115) return { x: 340, y: py };
                if (px >= 335 && py < 115) return { x: 340, y: 120 };
                if (py >= 115 && Math.abs(px - localTx) > 10) return { x: localTx, y: 120 };
             }
          }
          if (startBL) {
             const crossHalves = (py < 180 && localTy >= 180) || (py >= 180 && localTy < 180);
             if (crossHalves) {
                if (px < 185) return { x: 185, y: py };
                if (Math.abs(py - localTy) > 10) return { x: 185, y: localTy };
             } else if (Math.abs(px - localTx) > 10) {
                if (py < 180) {
                   if (py > 165) return { x: px, y: 160 };
                   return { x: localTx, y: 160 };
                } else {
                   if (py < 265) return { x: px, y: 270 };
                   return { x: localTx, y: 270 };
                }
             }
          }
          if (startBR) {
             const crossTableX = (px < 250 && localTx > 340) || (px > 340 && localTx < 250);
             const crossTableY = (py < 190 && localTy > 230) || (py > 230 && localTy < 190);
             if (crossTableX && py > 190 && py < 230) return { x: px, y: 250 };
             if (crossTableY && px > 240 && px < 350) return { x: 360, y: py };
          }
          
          return { x: localTx, y: localTy };
        }`;

if (content.includes(search)) {
    fs.writeFileSync('src/pages/index.tsx', content.replace(search, replace));
    console.log('Success');
} else {
    console.log('Search string not found!');
}
