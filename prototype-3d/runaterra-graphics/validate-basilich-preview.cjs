const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
 const page=await browser.newPage({viewport:{width:1000,height:620}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))});
 await page.addInitScript(()=>{const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=cb=>raf(t=>{if(cb.name==='frame'&&!document.querySelector('#loader')?.hidden)window.requestAnimationFrame(cb);else if(cb.name==='frame')window.testFrame=cb;else cb(t)})});
 await page.goto(process.argv[2],{waitUntil:'domcontentloaded',timeout:150000});
 await page.waitForFunction(()=>window.testFrame&&document.querySelector('#loader').hidden&&document.querySelector('#zone').textContent==='Basilich',null,{timeout:150000});
 let t=await page.evaluate(()=>performance.now());const step=async n=>{for(let i=0;i<n;i++){t+=80;await page.evaluate(t=>window.testFrame(t),t)}};
 await step(2);
 console.log('NO03 loaded with original protagonist');
 if(process.argv[3])await page.screenshot({path:process.argv[3]+'_street.jpg',type:'jpeg',quality:85,timeout:120000});
 await page.locator('#basil-visit').selectOption('market');await step(2);
 const map=()=>page.locator('#mini').evaluate(c=>c.toDataURL());const before=await map();
 await page.keyboard.down('w');await page.keyboard.down('Shift');await step(7);await page.keyboard.up('Shift');await page.keyboard.up('w');await step(2);assert.notEqual(await map(),before);
 await page.keyboard.press(' ');await step(4);
 await page.locator('[data-blook=old]').click();await step(1);
 await page.locator('[data-blook=new]').click();await step(1);
 await page.locator('#basil-visit').selectOption('shrine');await step(2);
 if(process.argv[3])await page.screenshot({path:process.argv[3]+'_shrine.jpg',type:'jpeg',quality:85,timeout:120000});
 assert.equal(errors.length,0,errors.join('\n'));console.log('PASS: real W+Shift moved map marker, jump input, A/B buttons and shrine selector, no page errors');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
