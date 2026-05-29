const sharp = require('sharp');

async function getBlueColor() {
    try {
        const { data, info } = await sharp('android/app/src/main/res/mipmap-xxhdpi/ic_launcher_foreground.png')
            .raw()
            .toBuffer({ resolveWithObject: true });
        
        // Sampling top-left corner usually gives transparent background in Adaptive Icons.
        // Wait, Asset Studio typically outputs transparent padding around the original image!
        // So we must sample at exactly the center of one of the quadrants.
        // Let's sample pixel at (info.width / 4, info.height / 4) assuming blue box covers it.
        const x = Math.floor(info.width / 4);
        const y = Math.floor(info.height / 4);
        
        const offset = (y * info.width + x) * info.channels;
        
        const r = data[offset];
        const g = data[offset + 1];
        const b = data[offset + 2];
        const a = info.channels === 4 ? data[offset + 3] : 255;
        
        console.log(`Sampled at (${x},${y}): rgba(${r}, ${g}, ${b}, ${a})`);
        
        const toHex = (c) => c.toString(16).padStart(2, '0');
        console.log(`HEX: #${toHex(r)}${toHex(g)}${toHex(b)}`);

    } catch (err) {
        console.error("Error:", err);
    }
}

getBlueColor();
