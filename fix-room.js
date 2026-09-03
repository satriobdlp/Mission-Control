const fs = require('fs');
let content = fs.readFileSync('src/pages/index.tsx', 'utf8');

const search = `      function drawRelaxRoomBotRight(t: number) {
        const r = roomBotRight;
        drawVending(r.x + 20, r.y + 10);
        drawVending(r.x + 44, r.y + 10);
        
        // Big dining table
        drawCoffeeTable(r.x + 50, r.y + 50, 80, 24);
        
        drawPlant(r.x + r.w - 24, r.y + 10);
        drawPlant(r.x + r.w - 24, r.y + 96);
        drawPainting(r.x + 140, r.y + 10, 18, 14, PAL.painting1);
      }`;

const replace = `      function drawRelaxRoomBotRight(t: number) {
        const r = roomBotRight;
        
        // Door is at r.x + 34 to r.x + 54 (x=240 to 260)
        // Move vending machines to the right of the door
        drawVending(r.x + 74, r.y + 10);
        drawVending(r.x + 98, r.y + 10);
        
        // Move painting to the left of the door
        drawPainting(r.x + 10, r.y + 10, 18, 14, PAL.painting1);
        
        // Big dining table
        drawCoffeeTable(r.x + 50, r.y + 50, 80, 24);
        
        drawPlant(r.x + r.w - 24, r.y + 10);
        drawPlant(r.x + r.w - 24, r.y + 96);
      }`;

if (content.includes(search)) {
    fs.writeFileSync('src/pages/index.tsx', content.replace(search, replace));
    console.log('Success');
} else {
    console.log('Search string not found!');
}
