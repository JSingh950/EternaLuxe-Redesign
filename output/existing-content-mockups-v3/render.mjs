import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const root=process.cwd(),out=path.join(root,'output/existing-content-mockups-v3');
const entries=[['home','index.html'],['house','house.html'],['collections','collections.html'],['floral-club','floral-club.html'],['about','about.html'],['contact','enquiries.html']];
const browser=await chromium.launch();const results=[];
for(const [name,file] of entries){
 let original=await fs.readFile(path.join(root,'dist',file),'utf8');
 let html=original.replace('<head>','<head><base href="../../dist/">').replace('</head>','<link rel="stylesheet" href="../output/existing-content-mockups-v3/design.css"></head>');
 html=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<noscript>[\s\S]*?<\/noscript>/gi,'');
 // All visible page content, photographs, forms and films retained verbatim.
 await fs.writeFile(path.join(out,name+'.html'),html);
 for(const width of [1440,375]){
 const p=await browser.newPage({viewport:{width,height:960},javaScriptEnabled:false,reducedMotion:'reduce'});
 await p.goto('file://'+path.join(out,name+'.html'));await p.evaluate(async()=>{for(const i of document.images){i.loading='eager'}await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));await document.fonts.ready;});
 const broken=await p.locator('main img').evaluateAll(es=>es.filter(e=>!e.complete||!e.naturalWidth).map(e=>e.src));assert.equal(broken.length,0,name+' broken image');
 const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert.ok(overflow<=1,`${name} ${width} overflow ${overflow}`);
 await p.screenshot({path:path.join(out,`${name}-${width}.png`),fullPage:true});results.push({name,width,brokenImages:broken.length,overflow,images:await p.locator('main img').count(),videos:await p.locator('video').count()});await p.close();
 }
}
await browser.close();await fs.writeFile(path.join(out,'checks.json'),JSON.stringify(results,null,2));
const links=entries.map(([n])=>`<article><h2>${n.replaceAll('-',' ')}</h2><p><a href="${n}.html">Open responsive preview</a> · <a href="${n}-375.png">Phone</a></p><a href="${n}-1440.png"><img src="${n}-1440.png" alt="${n} mockup"></a></article>`).join('');
await fs.writeFile(path.join(out,'index.html'),`<!doctype html><meta charset="utf-8"><title>Eternaluxe · Existing content design previews</title><style>body{margin:32px;background:#f2ebdd;color:#302c28;font:16px system-ui}main{display:grid;grid-template-columns:repeat(3,1fr);gap:28px}img{width:100%}a{color:inherit}h2{text-transform:capitalize}@media(max-width:800px){main{grid-template-columns:1fr}}</style><h1>Eternaluxe · Existing content, refined presentation</h1><p>Review-only browser mockups. All page copy and media retained from the current website. No new generated imagery. Live site unchanged.</p><main>${links}</main>`);
console.log(JSON.stringify(results));
