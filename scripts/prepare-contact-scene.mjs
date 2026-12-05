import sharp from 'sharp';import fs from 'node:fs/promises';
await fs.mkdir('dist/assets/contact-scene',{recursive:true});
await sharp('assets/contact-scene/reference-backdrop.png').resize({width:1440}).webp({quality:90}).toFile('dist/assets/contact-scene/reference-backdrop.webp');
