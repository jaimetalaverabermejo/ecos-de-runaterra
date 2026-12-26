// Playwright smoke test for the standalone export. Usage:
// CHROMIUM=/path/to/chromium node validate-preview.cjs http://localhost:8000/Placidium_v2.html
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:800,height:500}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  // Drive the real animation callback at a fixed timestep, not a mocked movement function.
  await page.addInitScript(()=>{
   const raf=window.requestAnimationFrame.bind(window);
   window.requestAnimationFrame=cb=>raf(t=>{
    if(cb.name==='frame'&&!document.querySelector('#loader')?.hidden)window.requestAnimationFrame(cb);
    else if(cb.name==='frame')window.testFrame=cb;
    else cb(t);
   });
  });
  await page.goto(process.argv[2],{waitUntil:'domcontentloaded',timeout:150000});
  await page.waitForFunction(()=>window.testFrame&&document.querySelector('#loader').hidden,null,{timeout:150000});
  let t=await page.evaluate(()=>performance.now());
  const step=async n=>{for(let i=0;i<n;i++){t+=80;await page.evaluate(t=>window.testFrame(t),t)}};
  await step(2);
  assert.match(await page.locator('#zone').innerText(),/Puerta sur|Placidium/);
  await page.locator('#demo-regions').click();await page.locator('[data-zone=rice]').click();
  await step(3);assert.equal(await page.locator('#zone').innerText(),'Camino de los Arrozales');
  const map=()=>page.locator('#mini').evaluate(c=>c.toDataURL());
  const before=await map();
  await page.keyboard.down('w');await page.keyboard.down('Shift');await step(7);await page.keyboard.up('Shift');await page.keyboard.up('w');await step(2);
  assert.notEqual(await map(),before,'JO04 minimap marker must move when running forward');
  await page.keyboard.press(' ');await step(3);
  assert.equal(errors.length,0,errors.join('\n'));
  console.log('JO05 loaded; zone selector JO04 loaded; real W+Shift changed JO04 minimap; jump input; no page errors.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
