import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.TEST_URL||'http://localhost:4173';
const browser=await chromium.launch();
try{for(const width of [375,768,1440,1920]){
 const p=await browser.newPage({viewport:{width,height:900},javaScriptEnabled:false,reducedMotion:'reduce'});
 await p.goto(base+'/house.html');
 await p.locator('.house-gallery-scene img').evaluateAll(async es=>Promise.all(es.map(e=>{e.loading='eager';return e.decode()})));
 assert.equal(await p.locator('.house-gallery-piece').count(),3);
 assert.equal(await p.locator('.selected-work-grid figure').count(),6);
 assert.equal(await p.locator('video').count(),3);
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 const bounds=await p.locator('.house-gallery-scene').boundingBox();
 const text=await p.locator('.house-gallery-intro').boundingBox();
 assert.ok(text.x>=bounds.x&&text.x+text.width<=bounds.x+bounds.width+1);
 for(const piece of await p.locator('.house-gallery-piece').all()){
  const box=await piece.boundingBox();assert.ok(box.y>=bounds.y&&box.y+box.height<=bounds.y+bounds.height+1);
  assert.equal(await piece.locator('img').evaluate(e=>getComputedStyle(e).objectFit),'contain');
 }
 assert.equal(await p.locator('.house-gallery-piece--2').evaluate(e=>getComputedStyle(e.querySelector('img')).objectPosition),'50% 100%');
 await p.close();
}console.log('House scene verified at four widths: three intact layered arrangements, six retained works, three films, live text, no overflow and no-JavaScript visibility.');}finally{await browser.close()}
