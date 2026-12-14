import './build.mjs'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try{
const page=await browser.newPage({viewport:{width:900,height:640}})
const errors=[]
page.on('pageerror',e=>errors.push(String(e)))
page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
await page.setContent('<button onclick="this.textContent=42">Click</button>')
async function inject(attrs={}){
const content=(await import('node:fs')).readFileSync('dist/santa-roam.js','utf8')
await page.evaluate(({attrs,content})=>{const s=document.createElement('script');Object.assign(s.dataset,attrs);s.text=content;document.body.append(s)},{attrs,content})
}
await inject({start:'left'})
const actor=page.locator('#santa-roam').locator('div').first()
await page.click('button')
assert.equal(await page.textContent('button'),'42')
const a=await actor.boundingBox()
const fps=await page.evaluate(()=>new Promise(resolve=>{let n=0,start=performance.now();requestAnimationFrame(function frame(t){n++;if(t-start<1100)requestAnimationFrame(frame);else resolve(n*1000/(t-start))})}))
console.log('fps',fps)
assert.ok((await actor.boundingBox()).x>a.x+40)
await page.emulateMedia({reducedMotion:'reduce'})
await page.waitForTimeout(80)
assert.equal((await actor.boundingBox()).x,836)
await page.emulateMedia({reducedMotion:'no-preference'})
await page.evaluate(()=>{
 window.shifts=0
 new PerformanceObserver(l=>l.getEntries().forEach(e=>window.shifts+=e.value)).observe({type:'layout-shift'})
 Math.random=()=>.3
 document.body.style.height='2000px'
 document.body.insertAdjacentHTML('beforeend','<article data-santa-land style="position:absolute;top:400px;width:500px;height:150px"></article><div data-santa-ignore><h1>Ignore</h1></div>')
 window.tick=async n=>{for(let i=0;i<n;i++){const f=window.pending;window.now+=1000/60;f(window.now)}}
 window.now=performance.now()
 window.requestAnimationFrame=f=>{window.pending=f;return 1}
})
await page.waitForTimeout(100)
const tick=n=>page.evaluate(n=>window.tick(n),n)
const pos=()=>page.evaluate(()=>document.querySelector('#santa-roam').shadowRoot.querySelector('div').getBoundingClientRect().y)
await tick(220)
assert.equal(await pos(),336)
await page.evaluate(()=>scrollTo(0,180))
await page.waitForTimeout(60)
await tick(85)
assert.equal(await pos(),576)
await page.setViewportSize({width:720,height:550})
await page.waitForTimeout(50)
await tick(2)
assert.equal(await pos(),486)
assert.equal(await page.evaluate(()=>window.shifts),0)
// More checks
assert.deepEqual(errors,[])
}finally{await browser.close()}
