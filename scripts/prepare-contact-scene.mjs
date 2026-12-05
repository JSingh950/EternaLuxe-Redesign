import sharp from 'sharp';import fs from 'node:fs/promises';
await fs.mkdir('dist/assets/contact-scene',{recursive:true});
// Retain the previous backdrop for rollback; never enlarge a source during export.
await sharp('assets/contact-scene/reference-backdrop.png').webp({lossless:true}).toFile('dist/assets/contact-scene/reference-backdrop.webp');
for(const scene of ['hero','ending']){
 const source=`assets/contact-scene/${scene}-sharp.png`;
 await sharp(source).webp({lossless:true,effort:6}).toFile(`dist/assets/contact-scene/${scene}-sharp.webp`);
 await sharp(source).resize({width:960,withoutEnlargement:true}).webp({quality:95,effort:6}).toFile(`dist/assets/contact-scene/${scene}-sharp-mobile.webp`);
}
