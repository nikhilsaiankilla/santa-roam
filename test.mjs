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
// More checks
assert.deepEqual(errors,[])
}finally{await browser.close()}
