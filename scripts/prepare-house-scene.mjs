import fs from 'node:fs/promises';
import sharp from 'sharp';
await fs.mkdir('dist/assets/house-scene',{recursive:true});
for(const name of ['desktop','mobile'])await sharp(`assets/house-scene/${name}.png`).resize({width:name==='desktop'?1920:1000,withoutEnlargement:true}).webp({quality:88}).toFile(`dist/assets/house-scene/${name}.webp`);
// Trim transparent padding only; retain every photographed flower and vessel.
for(const n of [1,2,6])await sharp(`assets/brand/owner-arrangement-${n}.png`).trim({threshold:0}).resize({height:1200,withoutEnlargement:true}).webp({quality:92,alphaQuality:100}).toFile(`dist/assets/house-scene/arrangement-${n}.webp`);
