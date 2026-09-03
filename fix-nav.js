const fs = require('fs');
let content = fs.readFileSync('src/pages/index.tsx', 'utf8');

const startIdx = content.indexOf('if (startTR) {');
const endIdx = content.indexOf('return { x: localTx, y: localTy };', startIdx);

const replace = `if (startTR) {
           const inCouchX = (x) => x > 230 && x < 320;
           const inCouchY = (y) => y > 50 && y < 110;
           const pxInside = inCouchX(px) && inCouchY(py);
           const txInside = inCouchX(localTx) && inCouchY(localTy);
           
           if (!pxInside && txInside) {
               if (px < 335) {
                   if (py < 115) return { x: px, y: 120 };
                   return { x: 340, y: 120 };
               }
               if (px >= 335) {
                   if (py > localTy + 5 && Math.abs(px - localTx) > 5) return { x: 340, y: localTy };
               }
           } else if (pxInside && !txInside) {
               if (px < 335) return { x: 340, y: py };
           } else if (!pxInside && !txInside) {
               if ((px < 230 && localTx > 320) || (px > 320 && localTx < 230)) {
                   if (py > 50 && py < 110) return { x: px, y: 120 };
               }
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
            const inTableX = (x) => x >= 240 && x <= 350;
            const inTableY = (y) => y >= 190 && y <= 235;

            if (inTableX(localTx) && inTableY(localTy)) localTy = 175;

            const blockedYGeneral = (x) => inTableX(x) && (inTableY(py) || inTableY(localTy) || (py < 190 && localTy > 235) || (py > 235 && localTy < 190));
            const blockedXGeneral = (y) => inTableY(y) && (inTableX(px) || inTableX(localTx) || (px < 240 && localTx > 350) || (px > 350 && localTx < 240));

            const safeX = !blockedXGeneral(py);
            const safeY = !blockedYGeneral(px);

            const canXThenY = safeX && !blockedYGeneral(localTx);
            const canYThenX = safeY && !blockedXGeneral(localTy);

            if (canXThenY && Math.abs(px - localTx) > 5) return { x: localTx, y: py };
            if (canYThenX && Math.abs(py - localTy) > 5) return { x: px, y: localTy };
            
            if (Math.abs(px - localTx) > 5 || Math.abs(py - localTy) > 5) {
               if (py < 190) {
                   if (px < 295) return { x: 235, y: 180 };
                   else return { x: 355, y: 180 };
               } else {
                   if (px < 295) return { x: 235, y: 245 };
                   else return { x: 355, y: 245 };
               }
            }
        }
        
        `;

content = content.substring(0, startIdx) + replace + content.substring(endIdx);
fs.writeFileSync('src/pages/index.tsx', content);
console.log('Successfully applied navigation fixes.');
