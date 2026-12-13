import {clamp,el,find,fine,range,smooth,write} from './geometry'

/** One shared camera for the stone, the seam and the support. The local
 *  eye response is independent of page progress and never moves a button. */
export function eye(){
 const stone=el('sculpture')
 const events=new AbortController(), {signal}=events
 let x=0,y=0,tx=0,ty=0,last=0,frame=0
 function settle(now:number){
   const gain=1-Math.exp(-clamp(now-last,1,55)/94)
   x+=(tx-x)*gain;y+=(ty-y)*gain
   last=now
   const done=Math.hypot(tx-x,ty-y)<.018
   if(done){x=tx;y=ty}
   write(stone,'--eye-x',x.toFixed(2)+'px')
   write(stone,'--eye-y',y.toFixed(2)+'px')
   frame=done?0:requestAnimationFrame(settle)
 }
 function move(a=0,b=0){
   tx=a;ty=b
   if(!frame&&Math.hypot(tx-x,ty-y)>.01){
    last=performance.now();frame=requestAnimationFrame(settle)
   }
 }
 function release(){move()}
 function approach(e:PointerEvent){
   if(e.pointerType!=='mouse'||!fine()){
     delete document.documentElement.dataset.pointer
     return release()
   }
   if(document.documentElement.dataset.pointer!=='mouse')document.documentElement.dataset.pointer='mouse'
   if(document.querySelector('dialog[open]'))return release()
   const r=stone.getBoundingClientRect()
   if(r.bottom<0||r.top>innerHeight)return release()
   const dx=(r.left+r.width*.5-e.clientX-x)/r.width
   const dy=(r.top+r.height*.46-e.clientY-y)/r.height
   const d=Math.hypot(dx,dy*1.35)
   const gain=range(d,.06,.27)*(1-range(d,.27,1.16))/Math.max(.14,d)
   move(dx*gain*Math.min(r.width*.025,10),dy*gain*Math.min(r.height*.011,7))
 }
 window.addEventListener('pointermove',approach,{signal,passive:true})
 document.documentElement.addEventListener('pointerleave',release,{signal})
 for(const event of ['scroll','blur','resize','pagehide','pointerdown'])window.addEventListener(event,release,{signal,passive:true})
 return ()=>{events.abort();delete document.documentElement.dataset.pointer;cancelAnimationFrame(frame);stone.style.removeProperty('--eye-x');stone.style.removeProperty('--eye-y')}
}

/** Scroll tracks outside the native held stage are read from real page
 *  geometry. No one-shot observer or delayed below-fold entrance. */
export function details(){
 const stone=el('sculpture'),silver=el('headline')
 const leaf=document.querySelector<HTMLImageElement>('[data-layer=bronze-inlay]')!
 const inlay=leaf.parentElement!
 const frame=el('closing-scene')
 const title=el('contacts-title')
 const shard=frame.querySelector<HTMLElement>('.fragment')!
 const image=shard.querySelector('img')!
 const arc=el('variants').querySelector<SVGElement>('[data-layer=arc]')!
 const gallery=arc.parentElement!
 const drawing=document.querySelector<HTMLElement>('.drawing')!
 const aisle=document.querySelector<HTMLElement>('.folio')!
 const relief=aisle.querySelector<HTMLElement>('.relief')!
 const chapter=el('services-title')
 const original=new Map<HTMLElement|SVGElement,Set<string>>()
 function set(e:HTMLElement|SVGElement,key:string,value:string){
   if(!original.has(e))original.set(e,new Set())
   original.get(e)!.add(key);write(e,key,value)
 }
 const fixed=(n:number)=>n.toFixed(3)
 const move=(node:HTMLElement,x:number,y:number)=>set(node,'translate',fixed(x)+'px '+fixed(y)+'px')
 const mask=(node:HTMLElement|SVGElement,top:number,right=0,left=0)=>{
   set(node,'clip-path',top+right+left<.0005?'none':'inset('+fixed(top*100)+'% '+fixed(right*100)+'% 0% '+fixed(left*100)+'%)')
 }
 const clean=()=>{
   original.forEach((props,node)=>props.forEach(k=>node.style.removeProperty(k)))
   original.clear()
 }
 const local=!fine()
 const paths=find<SVGPathElement>('.scheme path')
 const lines=find<HTMLElement>('.phases')
 const models=find<HTMLElement>('.wide [data-model]')
 const branch=relief.querySelector('img')!
 const pin=el('sequence').dataset.stage==='pinned'
 function render(){
   const h=Math.min(innerHeight,window.visualViewport?.height||innerHeight),travel=Math.max(0,document.documentElement.scrollHeight-h-scrollY)
   const hero=stone.getBoundingClientRect()
   const spark=inlay.getBoundingClientRect()
   const group=gallery.getBoundingClientRect()
   const shape=drawing.getBoundingClientRect()
   const olive=relief.getBoundingClientRect()
   const lettering=chapter.getBoundingClientRect()
   const slab=shard.getBoundingClientRect()
   const end=title.getBoundingClientRect()
   const progress=lines.map(line=>line.getBoundingClientRect())
   // A tall object should finish as its optical center clears the lower edge.
   // Short pages cannot scroll beyond their physical endpoint.
   const incoming=(top:number,size:number)=>{
     const finish=Math.max(top-travel,Math.min(h*.60,h*.84-Math.min(size*.69,h*.57)))
     return finish>=h*.91?1:range(h*.94-top,0,h*.94-finish)
   }
   const parallax=smooth(scrollY/Math.max(1,hero.height*.73))
   set(stone,'--pedestal',fixed(-hero.height*(local?.009:.019)*parallax)+'px')
   set(silver,'--silver',fixed(hero.height*(local?.041:.071)*parallax)+'px')
   if(leaf.dataset.quality==='full'){
     const span=Math.max(1,Math.min(h*.53,(spark.top+scrollY)*.89))
     const t=range(scrollY,0,span)
     const glow=Math.sin(Math.PI*t)
     set(inlay,'--leaf','url("'+leaf.currentSrc+'")')
     set(inlay,'--cut',fixed((1-t)*100)+'%')
     set(inlay,'--spark',fixed(glow*(local?.57:.83)))
     set(inlay,'--echo',fixed(range(t,.44,.67)*(1-range(t,.67,1))))
   }
   // In a tall, natural-flow window the samples can already fit beside
   // the opening viewport. Keep them legible but give the arc a visible
   // settling distance instead of consuming its whole approach offscreen.
   const alreadyHere=!pin&&group.top+scrollY<h*.72&&group.bottom+scrollY<h*1.10
   const v=alreadyHere?.58+.42*range(scrollY,0,Math.min(h*.24,group.height*1.15))
       :incoming(group.top,group.height)
   const arcLine=arc.querySelector('path')!
   mask(arcLine,0,(1-v)*.49,(1-v)*.49)
   models.forEach((node,i)=>{
     const axis=i/Math.max(1,models.length-1)-.5
     const t=1-range(v,Math.abs(axis)*.3,1)
     move(node,axis*group.width*(local?.065:.088)*t,
       group.height*(Math.abs(axis)<.2?.092:-.061)*t)
     set(node,'opacity',fixed(1-.7*t))
   })
   if(!pin){
     const u=incoming(shape.top,shape.height)
     paths.forEach((path,i)=>{
       set(path,'stroke-dasharray','1')
       set(path,'stroke-dashoffset',fixed(1-range(u,i*.15,.94)))
     })
     for(const box of find<SVGGElement>('.scheme [data-field]'))set(box,'opacity',fixed(range(u,.41,.92)))
     const s=incoming(lettering.top,lettering.height)
     mask(chapter,0,(1-s)*.76)
     if(branch.dataset.quality==='full'){
       const t=1-incoming(olive.top,olive.height)
       move(branch,-olive.height*.075*t,olive.height*.12*t)
       set(relief,'--unfold',fixed(100-95*t)+'%')
     }
   }
   lines.forEach((line,i)=>{
     const rect=progress[i]
     if(!rect.height)return
     const u=clamp((h*.72-rect.top)/rect.height)
     set(line,'--line-show',fixed(Math.sin(Math.PI*u)*.82))
     set(line,'--line-end',fixed(u))
     // Re-read the current record set when the extended list opens.
     for(const item of Array.from(line.children) as HTMLElement[]){
       const phase=range(u*rect.height,item.offsetTop-22,item.offsetTop+22)
       set(item,'--point',fixed(.43+phase*.57))
     }
   })
   const c=incoming(slab.top,slab.height)
   if(image.dataset.quality==='full'){
     const distance=(1-c)*(local?.07:.105)
     move(image,-slab.width*distance,slab.height*distance*.52)
     set(image,'--edge',fixed(56+44*c)+'%')
   }
   const text=incoming(end.top,end.height)
   mask(title,0,0,(1-text)*.86)
 }
 return {render,clean}
}
