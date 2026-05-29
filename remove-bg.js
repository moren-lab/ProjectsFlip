const sharp = require('sharp');

async function removeBlue() {
    try {
        const { data, info } = await sharp('resources/icon-foreground.png')
            .raw()
            .toBuffer({ resolveWithObject: true });
        
        // Let's sample pixel at (50, 50) assuming it's the solid blue background
        const x = 50;
        const y = 50;
        const offset = (y * info.width + x) * 4;
        
        const br = data[offset];
        const bg = data[offset + 1];
        const bb = data[offset + 2];
        
        console.log(`Background color found: rgb(${br}, ${bg}, ${bb})`);
        
        // Loop and make this color transparent (with some tolerance)
        const tolerance = 15;
        
        for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i+1];
            const b = data[i+2];
            
            if (
                Math.abs(r - br) < tolerance &&
                Math.abs(g - bg) < tolerance &&
                Math.abs(b - bb) < tolerance
            ) {
                data[i+3] = 0; // Set alpha to 0
            }
        }
        
        await sharp(data, {
            raw: {
                width: info.width,
                height: info.height,
                channels: 4
            }
        })
        .png()
        .toFile('resources/icon-foreground-transparent.png');
        
        console.log("Successfully removed background!");
    } catch (err) {
        console.error("Error:", err);
    }
}

removeBlue();
