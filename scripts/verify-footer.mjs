import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.TEST_URL||'http://localhost:4193';
const manifest=JSON.parse(await fs.readFile('dist/offline-manifest.json','utf8'));
for(const file of manifest.pages){const html=await fs.readFile('dist/'+file,'utf8');assert.equal((html.match(/class="shared-footer"/g)||[]).length,1,file);assert(html.includes('Private enquiries'));for(const link of ['index.html','house.html','collections.html','floral-club.html','about.html','enquiries.html','privacy.html','terms.html','cookies.html','accessibility.html','shipping.html','refunds.html'])assert(html.slice(html.indexOf('<footer class="shared-footer"')).includes(`href="${link}`),file+' missing '+link);}
console.log(`${manifest.pages.length} active pages contain the complete shared footer`);
await fs.mkdir('output/footer-review',{recursive:true});
const browser=await chromium.launch();
try{
for(const width of [375,768,1440,1920]){
 const p=await browser.newPage({viewport:{width,height:1000},reducedMotion:'reduce'});
 await p.addInitScript(()=>sessionStorage.setItem('eternaluxe-opening-v1','complete'));
 await p.goto(base+'/enquiries.html',{waitUntil:'networkidle'});
 if(await p.locator('[data-cookie=reject]').first().isVisible())await p.locator('[data-cookie=reject]').first().click();
 const footer=p.locator('.shared-footer');await footer.scrollIntoViewIfNeeded();
 assert.equal(await footer.locator('nav').count(),3);
 assert.equal(await footer.locator('a[href^="mailto:"]').getAttribute('href'),'mailto:info@eternaluxenet.com');
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 const clipped=await footer.locator('a,button,h3').evaluateAll(es=>es.some(e=>{const r=e.getBoundingClientRect();return r.left<0||r.right>innerWidth}));assert.equal(clipped,false);
 const control=footer.getByRole('button',{name:'Cookie Preferences',exact:true});await control.focus();await p.keyboard.press('Enter');assert(await p.locator('#cookie-dialog').isVisible());await p.keyboard.press('Escape');assert(await control.evaluate(e=>document.activeElement===e));
 await footer.screenshot({path:`output/footer-review/${width}.png`});
 await footer.locator('.shared-contact-link').click();await p.waitForURL('**/enquiries.html*');
 await p.close();console.log(width+' layout, links and keyboard cookie preferences passed');
}
const p=await browser.newPage({javaScriptEnabled:false,viewport:{width:375,height:812}});await p.goto(base+'/index.html');assert(await p.locator('.shared-footer').isVisible());assert(await p.locator('.shared-footer a[href="privacy.html"]').isVisible());await p.close();console.log('No-JavaScript footer visibility passed');
}finally{await browser.close()}
