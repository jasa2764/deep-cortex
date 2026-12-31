const {chromium}=require('playwright'),assert=require('node:assert'),path=require('node:path')
;(async()=>{let b=await chromium.launch({executablePath:process.env.CHROME,headless:true,args:['--enable-unsafe-swiftshader']})
try{
let p=await b.newPage({viewport:{width:1350,height:875}}),errors=[]
p.on('pageerror',e=>errors.push(String(e)));p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
await p.goto(process.argv[2]||require('url').pathToFileURL(path.resolve('index.html')).href);p.setDefaultTimeout(4500)
await p.waitForTimeout(550);console.log(errors);if(process.env.CAPTURE)await p.screenshot({path:'images/home.png'})
assert(await p.isVisible('canvas'))
if(process.env.CAPTURE)await p.locator('canvas').screenshot({path:'brain.png'})
for(let s of ['DFC','MEC','HIP','V1C','MTG'])await p.getByRole('button',{name:s,exact:true}).click()
await p.click('#spin');await p.click('#reset');await p.locator('#upper').press('Home');assert((await p.innerText('#interpret')).includes('47.4'))
await p.getByText('L6 CT',{exact:true}).click();assert.equal(await p.innerText('#cell'),'L6 CT · Corticothalamic')
await p.fill('#gene','NPTX2');await p.press('#gene','Enter');assert((await p.innerText('#gtitle')).startsWith('NPTX2'))
await p.click('#more');assert.equal(await p.locator('.row').count(),34)
for(let q of await p.locator('#genes button').all()){await q.click();assert((await p.innerText('#gtitle')).startsWith(await q.innerText()))}
await p.click('nav a[href="#receptors"]')
assert.equal(await p.locator('.tile').count(),48)
assert.equal(await p.locator('#pick option').count(),121)
if(process.env.CAPTURE)await p.locator('#receptors').screenshot({path:'images/atlas.png'})
for(const r of await p.locator('#region option').allTextContents()){
 await p.selectOption('#region',{label:r});assert(await p.locator('.tile').count()>=16)
}
for(const f of await p.locator('#family option').allTextContents()){
 await p.selectOption('#family',f);assert(await p.locator('button.pair').count()>0)
}
await p.click('#restore');await p.click('#expand');assert.equal(await p.locator('button.pair').count(),24)
await p.selectOption('#pick','CHRM2');assert.equal(await p.inputValue('#family'),'Acetylcholine')
let a=await p.inputValue('#first');await p.click('#swap');assert.equal(await p.inputValue('#second'),a)
await p.locator('.tile').nth(3).click();assert((await p.innerText('#detail')).includes('c-4'))
const dl=p.waitForEvent('download');await p.click('#save')
const csv=require('node:fs').readFileSync(await (await dl).path(),'utf8')
assert.equal(csv.split('\n').length,48*121+1)
await p.click('#goGene');assert((await p.innerText('#gtitle')).startsWith('CHRM2'))
await p.setViewportSize({width:390,height:820});await p.click('nav a[href="#receptors"]');await p.waitForTimeout(350);console.log('width',await p.evaluate(()=>document.documentElement.scrollWidth));assert(await p.evaluate(()=>document.documentElement.scrollWidth<=390))
assert(!errors.length,errors.join());console.log('passed')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
