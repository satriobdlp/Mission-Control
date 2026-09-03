const fs = require('fs');
let content = fs.readFileSync('src/pages/index.tsx', 'utf8');

const getNextWaypointStr = `function getNextWaypoint(px: number, py: number, tx: number, ty: number) {
            const safeX = (x: number) => Math.max(16, Math.min(x, 384));
            const safeY = (y: number) => Math.max(16, Math.min(y, 284));
            
            px = safeX(px); py = safeY(py);
            tx = safeX(tx); ty = safeY(ty);

            const roomTL = px < 202 && py < 146;
            const roomTR = px >= 202 && py < 146;
            const roomBL = px < 202 && py >= 146;
            const roomBR = px >= 202 && py >= 146;

            const targetTL = tx < 202 && ty < 146;
            const targetTR = tx >= 202 && ty < 146;
            const targetBL = tx < 202 && ty >= 146;
            const targetBR = tx >= 202 && ty >= 146;
            
            let localTx = tx;
            let localTy = ty;
            
            // Central hallway cross points
            const DOOR_TL_TR = { x: 202, y: 80 };
            const DOOR_BL_BR = { x: 202, y: 220 };
            const DOOR_TL_BL = { x: 75, y: 146 };
            const DOOR_TR_BR = { x: 250, y: 146 };

            // Determine local target based on room transitions
            if (roomTL && !targetTL) {
                if (targetTR || targetBR) { localTx = DOOR_TL_TR.x; localTy = DOOR_TL_TR.y; }
                else { localTx = DOOR_TL_BL.x; localTy = DOOR_TL_BL.y; }
            } else if (roomTR && !targetTR) {
                if (targetTL || targetBL) { localTx = DOOR_TL_TR.x; localTy = DOOR_TL_TR.y; }
                else { localTx = DOOR_TR_BR.x; localTy = DOOR_TR_BR.y; }
            } else if (roomBL && !targetBL) {
                if (targetTL || targetTR) { localTx = DOOR_TL_BL.x; localTy = DOOR_TL_BL.y; }
                else { localTx = DOOR_BL_BR.x; localTy = DOOR_BL_BR.y; }
            } else if (roomBR && !targetBR) {
                if (targetTR || targetTL) { localTx = DOOR_TR_BR.x; localTy = DOOR_TR_BR.y; }
                else { localTx = DOOR_BL_BR.x; localTy = DOOR_BL_BR.y; }
            }

            // Cross-door jumps to prevent wall clipping
            if (roomTL && !targetTL && px >= 170 && py < 95 && (targetTR || targetBR)) return { x: 225, y: DOOR_TL_TR.y };
            if (roomTR && !targetTR && px <= 225 && py < 95 && (targetTL || targetBL)) return { x: 170, y: DOOR_TL_TR.y };
            
            if (roomTL && !targetTL && py >= 115 && px < 95 && targetBL) return { x: DOOR_TL_BL.x, y: 175 };
            if (roomBL && !targetBL && py <= 175 && px < 95 && (targetTL || targetTR)) return { x: DOOR_TL_BL.x, y: 115 };
            
            if (roomBL && !targetBL && px >= 170 && py > 195 && targetBR) return { x: 225, y: DOOR_BL_BR.y };
            if (roomBR && !targetBR && px <= 225 && py > 195 && (targetBL || targetTL)) return { x: 170, y: DOOR_BL_BR.y };
            
            if (roomTR && !targetTR && py >= 115 && px > 225 && targetBR) return { x: DOOR_TR_BR.x, y: 175 };
            if (roomBR && !targetBR && py <= 175 && px > 225 && (targetTR || targetTL)) return { x: DOOR_TR_BR.x, y: 115 };

            // Intra-room obstacle avoidance
            if (roomTL) {
                if (Math.abs(px - localTx) > 5 || Math.abs(py - localTy) > 5) {
                    if (py < 100 && localTy > 100) return { x: px, y: 105 };
                    if (py > 100 && localTy < 100) return { x: localTx, y: 105 };
                }
            } else if (roomTR) {
                const inCouchX = (x: number) => x >= 230 && x <= 325;
                const inCouchY = (y: number) => y >= 50 && y <= 115;
                const pxInside = inCouchX(px) && inCouchY(py);
                const txInside = inCouchX(localTx) && inCouchY(localTy);
                
                if (!pxInside && txInside) {
                    if (px < 335) {
                        if (py < 125) return { x: px, y: 125 };
                        return { x: 345, y: 125 };
                    }
                    if (px >= 335) {
                        if (py > localTy && Math.abs(px - localTx) > 5) return { x: 345, y: localTy };
                    }
                } else if (pxInside && !txInside) {
                    if (px < 335) return { x: 345, y: py };
                } else if (!pxInside && !txInside) {
                    if ((px < 230 && localTx > 325) || (px > 325 && localTx < 230)) {
                        if (py >= 50 && py <= 115) return { x: px, y: 125 };
                        if (Math.abs(py - 125) < 5 && Math.abs(px - localTx) > 5) return { x: localTx, y: 125 };
                    }
                }
            } else if (roomBL) {
                if (Math.abs(px - localTx) > 5 || Math.abs(py - localTy) > 5) {
                    if (py < 190 && localTy > 190) return { x: px, y: 195 };
                    if (py > 190 && localTy < 190) return { x: localTx, y: 195 };
                }
            } else if (roomBR) {
                const inTableX = (x: number) => x >= 240 && x <= 350;
                const inTableY = (y: number) => y >= 185 && y <= 240;
                
                if (inTableX(localTx) && inTableY(localTy)) localTy = 175;

                const blockedYGeneral = (x: number) => inTableX(x) && (inTableY(py) || inTableY(localTy) || (py < 185 && localTy > 240) || (py > 240 && localTy < 185));
                const blockedXGeneral = (y: number) => inTableY(y) && (inTableX(px) || inTableX(localTx) || (px < 240 && localTx > 350) || (px > 350 && localTx < 240));

                const safeX = !blockedXGeneral(py);
                const safeY = !blockedYGeneral(px);

                const canXThenY = safeX && !blockedYGeneral(localTx);
                const canYThenX = safeY && !blockedXGeneral(localTy);

                if (canXThenY && Math.abs(px - localTx) > 5) return { x: localTx, y: py };
                if (canYThenX && Math.abs(py - localTy) > 5) return { x: px, y: localTy };
                
                if (Math.abs(px - localTx) > 5 || Math.abs(py - localTy) > 5) {
                   if (py < 185) {
                       if (px < 295) return { x: 235, y: 175 };
                       else return { x: 355, y: 175 };
                   } else {
                       if (px < 295) return { x: 235, y: 245 };
                       else return { x: 355, y: 245 };
                   }
                }
            }
            
            return { x: localTx, y: localTy };
        }`;

content = content.replace(/function getNextWaypoint[\s\S]*?return \{ x: localTx, y: localTy \};\s*\}/, getNextWaypointStr);

// Fix wandering target
const wanderingStr = `} else if (agent.status === 'wandering') {
              targetX = roomBotRight.x + 80 + Math.cos(t * 0.0005 + (agent.seed || idx)) * 40;
              targetY = roomBotRight.y + 100 + Math.sin(t * 0.0007 + (agent.seed || idx)) * 15;
            }`;
content = content.replace(/\} else if \(agent\.status === 'wandering'\) \{[\s\S]*?\}/, wanderingStr);

fs.writeFileSync('src/pages/index.tsx', content);
console.log('Fixed navigation entirely');
