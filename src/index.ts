import {painter,santa} from './art'
const options={...(document.currentScript as HTMLScriptElement)?.dataset}
const clamp=(v:number,l:number,h:number)=>Math.max(l,Math.min(h,v))
const number=(v:string|undefined,f:number,min:number,max:number)=>v?.trim()&&Number.isFinite(+v)?clamp(+v,min,max):f
const rand=(lo:number,hi:number)=>lo+Math.random()*(hi-lo)
function mount(o:Record<string,string|undefined>){
 const root=document.createElement('div')
 root.id='santa-roam'
 root.setAttribute('aria-hidden','true')
 root.style.cssText='all:initial!important;position:fixed!important;inset:0!important;pointer-events:none!important;z-index:2147483647!important;overflow:hidden!important'
 const shadow=root.attachShadow({mode:'open'})
 const canvas=document.createElement('canvas')
 canvas.style.cssText='display:block;width:100%;height:100%;pointer-events:none'
 const ctx=canvas.getContext('2d')
 if(!ctx)return
 const draw=painter(ctx)
 const hit=document.createElement('div')
 hit.style.cssText='position:absolute;left:0;top:0;pointer-events:auto;cursor:pointer'
 shadow.append(canvas,hit)
 document.body.append(root)
 const abort=new AbortController(), signal=abort.signal
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const scale=Math.round(number(o.size,4,1,12)),S=16*scale,speed=number(o.speed,1,.1,5)
 let W=0,H=0,x=0,y=0,dir=o.start==='right'||(o.start!=='left'&&Math.random()<.5)?-1:1
 let state='walk',timer=3,time=0,quiet=0,raf=0,prev=0,bad=0,light=false
 function resize(){
 W=root.clientWidth;H=root.clientHeight
 const d=Math.min(devicePixelRatio||1,Math.sqrt(12000000/(W*H||1)))
 canvas.width=Math.round(W*d);canvas.height=Math.round(H*d)
 ctx!.setTransform(d,0,0,d,0,0);ctx!.imageSmoothingEnabled=false
 x=clamp(x,0,W-S);y=H
 }
 resize();x=dir===1?0:Math.max(0,W-S)
 function wave(){state='wave';timer=1.3}
 function wake(){quiet=0;if(state==='sleep')wave()}
 window.addEventListener('pointermove',wake,{signal,passive:true})
 window.addEventListener('resize',resize,{signal})
 hit.onclick=()=>{quiet=0;wave()}
 function step(dt:number){
 time+=dt;quiet+=dt;timer-=dt
 if(quiet>=20)state='sleep'
 else if(timer<=0){
 if(state==='walk'){state='idle';timer=rand(.5,1.8)}
 else {state='walk';timer=rand(2,5);if(Math.random()<.4)dir*=-1}
 }
 if(state==='walk'){
 x+=dir*72*speed*dt
 if(x<=0||x>=W-S){dir=x<=0?1:-1;x=clamp(x,0,W-S)}
 }
 }
 function render(){
 ctx!.clearRect(0,0,W,H)
 const still=motion.matches
 const px=still?Math.max(0,W-S):Math.round(x),py=still?H-S:Math.round(y-S)
 const phase=still?0:Math.floor(time*(state==='sleep'?1:state==='idle'?2:7))%2
 const walk=state==='walk',sleep=state==='sleep'
 draw(santa(walk||state==='wave'?phase:0,state==='wave',sleep),px,py+(walk?0:phase*scale),scale,still||dir<0)
 if(sleep&&!still)draw(['ggg','..g','.g.','g..','ggg'],px+S/2,py-7*scale-phase*scale,scale)
 hit.style.width=hit.style.height=S+'px';hit.style.transform='translate('+px+'px,'+py+'px)'
 }
 function stop(){cancelAnimationFrame(raf);abort.abort();root.remove()}
 function loop(now:number){
 const delta=prev?(now-prev)/1000:0;prev=now
 bad=delta>.045?bad+Math.min(delta,.25):Math.max(0,bad-delta*2)
 if(bad>=3){if(light){stop();return}light=true;bad=0}
 if(!motion.matches)step(Math.min(delta,.08))
 render()
 if(!motion.matches)raf=requestAnimationFrame(loop)
 }
 function resume(){cancelAnimationFrame(raf);prev=0;if(!document.hidden)raf=requestAnimationFrame(loop)}
 document.addEventListener('visibilitychange',resume,{signal})
 motion.addEventListener('change',resume,{signal})
 window.addEventListener('resize',()=>{if(motion.matches)resume()},{signal})
 resume()
 return stop
}
function boot(){if(!document.getElementById('santa-roam'))mount(options)}
if(document.body)boot()
else document.addEventListener('DOMContentLoaded',boot,{once:true})
