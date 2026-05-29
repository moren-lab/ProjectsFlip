const sharp = require('sharp');
const fs = require('fs');

async function processImages() {
    try {
        const logoPath = 'src/assets/O.png';
        
        // 1. Create a beautiful dark gradient or solid color background (1024x1024)
        await sharp({
            create: {
                width: 1024,
                height: 1024,
                channels: 4,
                background: { r: 8, g: 8, b: 10, alpha: 1 } // #08080a
            }
        })
        .png()
        .toFile('resources/icon-background.png');

        // 2. Create the foreground: O.png scaled down to 700x700 inside a transparent 1024x1024 canvas.
        const original = sharp(logoPath);
        
        const overlay = await original
            .resize({
                width: 700,
                height: 700,
                fit: 'contain',
                background: { r: 0, g: 0, b: 0, alpha: 0 }
            })
            .toBuffer();

        await sharp({
            create: {
                width: 1024,
                height: 1024,
                channels: 4,
                background: { r: 0, g: 0, b: 0, alpha: 0 }
            }
        })
        .composite([{ input: overlay, gravity: 'center' }])
        .png()
        .toFile('resources/icon-foreground.png');

        // 3. Create splash screen (2732x2732)
        const splashOverlay = await original
            .resize({
                width: 1000,
                height: 1000,
                fit: 'contain',
                background: { r: 0, g: 0, b: 0, alpha: 0 }
            })
            .toBuffer();
            
        await sharp({
            create: {
                width: 2732,
                height: 2732,
                channels: 4,
                background: { r: 8, g: 8, b: 10, alpha: 1 }
            }
        })
        .composite([{ input: splashOverlay, gravity: 'center' }])
        .png()
        .toFile('resources/splash.png');

        console.log("Images successfully generated!");

    } catch (err) {
        console.error("Error generating images:", err);
    }
}

processImages();
