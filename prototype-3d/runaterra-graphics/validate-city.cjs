// Build the standalone with the debug argument, then serve it over HTTP.
// CHROMIUM=/path/to/chromium node validate-city.cjs http://localhost:8000/city.html [capture-directory]
const {chromium}=require('playwright');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');
const out=process.argv[3]||'city-checks';fs.mkdirSync(out,{recursive:true});
(async()=>{let b=await chromium.launch({...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});try{
let p=await b.newPage({viewport:{width:900,height:550}});let errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('PAGE',e.message)});p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.addInitScript(()=>{const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=cb=>raf(t=>{if(cb.name==='frame'&&!document.querySelector('#loader')?.hidden){window.requestAnimationFrame(cb)}else if(cb.name==='frame')window.testFrame=cb;else cb(t)})});
await p.goto(process.argv[2],{waitUntil:'domcontentloaded',timeout:150000});await p.waitForFunction(()=>window.pilotTest&&window.testFrame&&document.querySelector('#loader').hidden,null,{timeout:150000});
console.log('FINAL',await p.evaluate(()=>window.pilotTest.state()));const nav=await p.evaluate(()=>window.pilotTest.nav());console.log('NAV',nav);assert.deepEqual(nav,{h:-141521117,walkable:1821,links:6076,walls:166});
await p.evaluate(()=>window.pilotTest.pose(16,41,0,.42,14));await p.screenshot({path:path.join(out,'stair_clear.png'),timeout:120000});
await p.evaluate(()=>window.pilotTest.pose(19,38.65,0,.38,13));let prev=await p.evaluate(()=>window.pilotTest.state());await p.keyboard.down('w');await p.evaluate(()=>window.pilotTest.walkSim(24));await p.keyboard.up('w');await p.evaluate(()=>window.pilotTest.step(.015));let next=await p.evaluate(()=>window.pilotTest.state());console.log('STAIR',prev.p,next.p,next.valid);assert(next.p[1]>prev.p[1]+1);assert(next.valid);await p.screenshot({path:path.join(out,'stair_walk.png'),timeout:120000});
await p.evaluate(()=>window.pilotTest.pose(65,20,.06,.37,19));await p.screenshot({path:path.join(out,'plaza_final.png'),timeout:120000});
assert.equal(errs.length,0,errs.join(';'));console.log('PASS');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
