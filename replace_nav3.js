const fs = require('fs');
let content = fs.readFileSync('src/pages/index.tsx', 'utf8');

const startIdx = content.indexOf('function getNextWaypoint');
const endIdx = content.indexOf('function frame(', startIdx);

const replace = `      function getNextWaypoint(px: number, py: number, tx: number, ty: number) {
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

        // Route to the appropriate door
        if (startTL && !targetTL) {
           if (targetTR || targetBR) { localTx = 180; localTy = 80; } 
           else { localTx = 75; localTy = 120; } 
        } else if (startTR && !targetTR) {
           if (targetTL || targetBL) { localTx = 220; localTy = 80; } 
           else { localTx = 245; localTy = 120; } 
        } else if (startBL && !targetBL) {
           if (targetTL || targetTR) { localTx = 75; localTy = 170; } 
           else { localTx = 180; localTy = 220; } 
        } else if (startBR && !targetBR) {
           if (targetTR || targetTL) { localTx = 245; localTy = 170; } 
           else { localTx = 220; localTy = 220; } 
        }

        // Cross-door jumps (forces the avatar through the wall when close enough)
        if (startTL && !targetTL && px >= 175 && py < 95 && (targetTR || targetBR)) return { x: 225, y: 80 };
        if (startTR && !targetTR && px <= 225 && py < 95 && (targetTL || targetBL)) return { x: 175, y: 80 };
        
        if (startTL && !targetTL && py >= 115 && px < 95 && targetBL) return { x: 75, y: 175 };
        if (startBL && !targetBL && py <= 175 && px < 95 && (targetTL || targetTR)) return { x: 75, y: 115 };
        
        if (startBL && !targetBL && px >= 175 && py > 195 && targetBR) return { x: 225, y: 220 };
        if (startBR && !targetBR && px <= 225 && py > 195 && (targetBL || targetTL)) return { x: 175, y: 220 };
        
        if (startTR && !targetTR && py >= 115 && px > 225 && targetBR) return { x: 245, y: 175 };
        if (startBR && !targetBR && py <= 175 && px > 225 && (targetTR || targetTL)) return { x: 245, y: 115 };

        // Door clearing (step into the room before doing vertical/horizontal routing)
        if (startTL && px > 180 && py < 95 && targetTL) return { x: 180, y: 80 };
        if (startTL && px < 95 && py > 120 && targetTL) return { x: 75, y: 120 };
        if (startTR && px < 220 && py < 95 && targetTR) return { x: 220, y: 80 };
        if (startTR && px > 225 && py > 120 && targetTR) return { x: 245, y: 120 };
        if (startBL && px < 95 && py < 170 && targetBL) return { x: 75, y: 170 };
        if (startBL && px > 180 && py > 195 && targetBL) return { x: 180, y: 220 };
        if (startBR && px < 220 && py > 195 && targetBR) return { x: 220, y: 220 };
        if (startBR && px > 225 && py < 170 && targetBR) return { x: 245, y: 170 };
        
        // Intra-room routing
        if (startTL) {
           if (Math.abs(px - localTx) > 5) {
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
              if (py > localTy + 5 && Math.abs(px - localTx) > 5) return { x: 340, y: localTy };
           }
           if (px > 250 && localTx < 220) { 
              if (px < 335 && py < 115) return { x: 340, y: py };
              if (px >= 335 && py < 115) return { x: 340, y: 120 };
              if (py >= 115 && Math.abs(px - localTx) > 5) return { x: localTx, y: 120 };
           }
        }
        if (startBL) {
           const crossHalves = (py < 180 && localTy >= 180) || (py >= 180 && localTy < 180);
           if (crossHalves) {
              if (px < 185) return { x: 185, y: py };
              if (Math.abs(py - localTy) > 5) return { x: 185, y: localTy };
           } else if (Math.abs(px - localTx) > 5) {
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
      }
      
      `;

content = content.substring(0, startIdx) + replace + content.substring(endIdx);
fs.writeFileSync('src/pages/index.tsx', content);
console.log('Successfully applied bulletproof navigation logic.');
