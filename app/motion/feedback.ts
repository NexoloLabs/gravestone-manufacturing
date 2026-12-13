import {find} from './geometry'

/** Actual React state changes instantly. Only the printed surfaces interpolate. */
export function gallery(){
 const windows=new Map<HTMLElement,string[]>()
 const active=new Set<Animation>()
 let current=document.querySelector<HTMLElement>('.tabs [aria-selected=true]')
 const line=()=>{
   const next=document.querySelector<HTMLElement>('.tabs [aria-selected=true]')
   if(next&&current&&next!==current&&current.isConnected){
     const x=current.offsetLeft-next.offsetLeft
     const y=current.offsetTop+current.offsetHeight-next.offsetTop-next.offsetHeight
     const matches=Math.abs(y)<4
     const duration=matches?265:165
     if(next.offsetWidth&&typeof KeyframeEffect!=='undefined'&&'pseudoElement' in KeyframeEffect.prototype){
       const ratio=current.offsetWidth/next.offsetWidth
       const start=matches?'translateX('+x+'px) scaleX('+ratio+')':'scaleX(.25)'
       const bar=next.animate([{transform:start},{transform:'none'}],{
         pseudoElement:'::after',duration,easing:'cubic-bezier(.15,.55,.3,1)'})
       active.add(bar)
       bar.onfinish=bar.oncancel=()=>active.delete(bar)
     }
   }
   current=next
 }
 function refresh(){
   for(const surface of find<HTMLElement>('.samples')){
     const items=find<HTMLElement>('button[data-model]',surface)
     const next=items.map(e=>e.dataset.model!)
     const prev=windows.get(surface)
     windows.set(surface,next)
     if(!prev?.length||prev.join('|')===next.join('|'))continue
     const shared=prev.find(id=>next.includes(id))
     if(!shared||!surface.clientWidth)continue
     const direction=Math.sign(prev.indexOf(shared)-next.indexOf(shared))
     if(!direction)continue
     for(const a of surface.getAnimations({subtree:true}))if(a.id==='window-step')a.cancel()
     const step=(items[1]?.offsetLeft-items[0].offsetLeft)||items[0].clientWidth
     const distance=step*direction
     for(const item of items){
       const visible=prev.includes(item.dataset.model!)
       const animation=item.animate([
         {transform:'translateX('+distance+'px)',opacity:visible?1:0},
         {transform:'translateX(0px)',opacity:1}
       ],{id:'window-step',duration:245,easing:'cubic-bezier(.15,.55,.3,1)'})
       active.add(animation)
       animation.onfinish=animation.oncancel=()=>active.delete(animation)
     }
   }
   for(const surface of windows.keys())if(!surface.isConnected)windows.delete(surface)
 }
 const mo=new MutationObserver(records=>{
   if(records.some(e=>e.attributeName==='aria-selected'))line()
   if(records.some(e=>e.target instanceof Element&&e.target.matches('.samples')))refresh()
 })
 refresh();mo.observe(document.querySelector('#top')!,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-selected']})
 return ()=>{mo.disconnect();active.forEach(a=>a.cancel());active.clear();windows.clear()}
}
