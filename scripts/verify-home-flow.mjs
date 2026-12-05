import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import sharp from 'sharp';
const browser=await chromium.launch();
await fs.mkdir('output/home-flow-review',{recursive:true});
try{
for(const [width,height] of [[375,812],[768,1024],[1440,900],[1920,1080],[1366,650]]){
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:2,reducedMotion:'reduce'});
 await page.addInitScript(()=>sessionStorage.setItem('eternaluxe-opening-v1','complete'));
 await page.goto('http://localhost:4193/',{waitUntil:'networkidle'});
 if(await page.locator('[data-cookie=reject]').first().isVisible())await page.locator('[data-cookie=reject]').first().click();
 await page.locator('.flow-club').scrollIntoViewIfNeeded();
 for(const img of await page.locator('.home-flow img').all())await img.evaluate(i=>i.decode());
 for(const img of await page.locator('.home-flow img').all()){const r=await img.evaluate(i=>({src:i.currentSrc,display:i.getBoundingClientRect().width}));const native=await sharp('dist'+new URL(r.src).pathname).metadata();assert(native.width>=r.display*1.6,`Insufficient floral image resolution: ${JSON.stringify(r)}`);}
 assert.equal(await page.locator('.home-flow video').count(),0);
 assert.equal(await page.locator('.home-flow .text-link').count(),5);
 assert.equal(await page.locator('[data-venue]').count(),1);
 const layers=await page.evaluate(()=>({atmosphere:getComputedStyle(document.querySelector('.home-flow')).isolation,products:[...document.querySelectorAll('.flow-arrangement,.flow-arrangement img,.flow-club figure,.flow-club img')].map(e=>{const s=getComputedStyle(e);return {mask:s.maskImage,clip:s.clipPath,opacity:s.opacity}}),scenery:[...document.querySelectorAll('.flow-opening,.flow-story,.flow-club')].map(e=>{const s=getComputedStyle(e,'::before');return {width:parseFloat(s.width),left:e.getBoundingClientRect().left+parseFloat(s.left)+new DOMMatrix(s.transform).m41,isolation:getComputedStyle(e).isolation,z:s.zIndex}})}));
 assert.equal(layers.atmosphere,'isolate');for(const p of layers.products){assert.equal(p.mask,'none');assert.equal(p.clip,'none');assert.equal(p.opacity,'1');}for(const scene of layers.scenery){assert(Math.abs(scene.width-width)<2,'Scenery must cover full viewport width');assert(Math.abs(scene.left)<2,'Scenery must reach the viewport edge without a side strip');assert.equal(scene.isolation,'auto');assert.equal(scene.z,'-1');}
 const report=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,clipped:[...document.querySelectorAll('.home-flow h2,.home-flow .text-link')].filter(e=>{let r=e.getBoundingClientRect();return r.left<0||r.right>innerWidth}),weight:getComputedStyle(document.querySelector('.home-flow .text-link')).fontWeight}));
 assert.equal(report.overflow,false);assert.equal(report.clipped.length,0);assert.equal(report.weight,'400');
 await page.evaluate(()=>scrollTo(0,0));
 await page.screenshot({path:`output/home-flow-review/${width}.png`,fullPage:true,scale:'css'});
 await page.close();console.log(`${width}x${height}: images, links, overflow, rotation markup passed`);
}
const page=await browser.newPage({javaScriptEnabled:false,viewport:{width:375,height:812}});await page.goto('http://localhost:4193/');assert(await page.locator('.flow-opening').isVisible());assert(await page.locator('.flow-arrangement img').first().isVisible());await page.close();console.log('No-JavaScript visibility passed');
}finally{await browser.close()}
