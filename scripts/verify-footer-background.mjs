import {chromium} from 'playwright';
import sharp from 'sharp';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const base=process.env.TEST_URL||'http://localhost:4193';
await fs.mkdir('output/footer-background-review',{recursive:true});
const browser=await chromium.launch();
try{for(const width of [375,1440,1920]){
 const p=await browser.newPage({viewport:{width,height:1000},javaScriptEnabled:false});
 await p.goto(base,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
 await p.evaluate(()=>{const f=document.querySelector('.shared-footer');scrollTo({top:f.getBoundingClientRect().top+scrollY-200,behavior:'instant'})});
 const y=await p.locator('.shared-footer').evaluate(e=>Math.round(e.getBoundingClientRect().top));assert(y>5&&y<990);
 const png=await p.screenshot({path:`output/footer-background-review/${width}.png`});
 const {data,info}=await sharp(png).removeAlpha().raw().toBuffer({resolveWithObject:true});
 for(const x of [10,Math.floor(width/2),width-10]){for(let c=0;c<3;c++){const a=data[((y-2)*info.width+x)*info.channels+c],b=data[((y+2)*info.width+x)*info.channels+c];assert(Math.abs(a-b)<=3,`Abrupt color seam at ${width}px, x=${x}: ${a} vs ${b}`)}}
 await p.close();console.log(`${width}px: no abrupt color seam between homepage and footer`);
}}finally{await browser.close()}
