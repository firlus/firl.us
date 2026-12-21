// background.png (transparent sky) → monochrome src/assets/hero.png, without metadata.
import sharp from 'sharp';

const { width, height } = await sharp('background.png')
  .greyscale()
  .toColourspace('srgb')
  .png({ compressionLevel: 9 })
  .toFile('src/assets/hero.png');
console.log(`src/assets/hero.png ${width}×${height}`);
