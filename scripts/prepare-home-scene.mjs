import sharp from 'sharp';import fs from 'node:fs/promises';
await fs.mkdir('dist/assets/home-scene',{recursive:true});
for(const [name,source] of [['setting','assets/home-scene/setting.png'],['club-complete','assets/home-scene/club-complete.png'],['arrangement-3','assets/brand/owner-arrangement-3.png'],['arrangement-5','assets/brand/owner-arrangement-5.png']]){
 await sharp(source).webp({lossless:true,effort:6}).toFile(`dist/assets/home-scene/${name}.webp`);
 await sharp(source).resize({width:640,withoutEnlargement:true}).webp({quality:95,effort:6}).toFile(`dist/assets/home-scene/${name}-mobile.webp`);
}
