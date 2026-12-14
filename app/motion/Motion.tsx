'use client'

import {useEffect} from 'react'
import {calm,desktopLayout,el,fine,ids,layout,mixed,precise,reduce,type Cleanup,type Stage} from './geometry'
import {prepare} from './ready'
import {links} from './navigation'
import {details,eye} from './scene'
import {gallery} from './feedback'
import {score} from './score'
import {daylight} from './grazing'

type Desktop=typeof import('./stage')
type Point={id:string;top:number;held?:boolean}
function mount(){
 const lifetime=new AbortController(), {signal}=lifetime
 const waiting=prepare(signal)
 const page=document.documentElement
 const scrollBox=el('sequence')
 const main=el('top')
 const events=[layout,precise,mixed,reduce,'(any-pointer:coarse)','(orientation:portrait)']
 let stage:Stage|undefined, desktop:Desktop|undefined, scene:ReturnType<typeof details>|undefined
 let engraving:ReturnType<typeof score>|undefined,light:ReturnType<typeof daylight>|undefined
 let pointer:Cleanup|undefined, slides:Cleanup|undefined
 let version=0,paint=0,refresh=0,key='',ready=false,paused=false,replaced=false
 let remembered:Point|null=null,view=''
 const viewport=()=>[innerWidth,innerHeight,fine(),calm(),window.visualViewport?.scale??1].join(':')
 const nav=links(()=>stage)
 const currently=()=>ids.map(el)
 const gap=()=>Math.max(30,innerHeight*.044)
 function fits(){
   return fine()&&!calm()&&(window.visualViewport?.scale??1)<=1.01&&!document.querySelector('.all-services[open],#workshop .extension[open]')&&
     currently().every(panel=>panel.offsetHeight+gap()*2<=innerHeight)
 }
 function focusPoint():Point|null{
   if(scrollY<1)return null
   const focused=document.activeElement?.closest<HTMLElement>('#vista > section')
   const chapter=scrollBox.dataset.chapter
   const r=scrollBox.getBoundingClientRect()
   if(chapter&&r.top<=2&&r.bottom>=innerHeight-2){
     // While crossing two chapters, restore the nearer of the two legible
     // poses, never a hidden or half-drawn control.
     const p=-r.top/Math.max(1,r.height-innerHeight)
     const holds=scrollBox.dataset.holds!.split(',').map(Number)
     const nearest=holds.reduce((n,x,i)=>Math.abs(x-p)<Math.abs(holds[n]-p)?i:n,0)
     const id=focused?.id||(chapter==='crossing'?ids[nearest]:chapter)
     return {id,top:el(id).getBoundingClientRect().top,held:true}
   }
   if(!chapter)for(const panel of currently()){
     const box=panel.getBoundingClientRect()
     if(box.bottom>=innerHeight*.5&&box.top<=innerHeight*.5)return {id:panel.id,top:box.top}
   }
   for(const id of ['hero',...ids,'workshop','cost','faq','contacts','colophon']){
     const box=el(id).getBoundingClientRect()
     if(box.bottom>innerHeight*.2&&box.top<innerHeight)return {id,top:box.top}
   }
   return null
 }
 function dispose(){
   cancelAnimationFrame(paint);paint=0
   engraving?.clean();light?.destroy();scene?.clean();stage?.destroy();pointer?.();slides?.()
   engraving=light=undefined
   scene=stage=pointer=slides=undefined
 }
 function render(){
   paint=0
   if(!paused&&!document.hidden){
     light?.sync()
     engraving?.sample()
     scene?.render()
     // A CSS/media change can reflow the old stage before the resize event.
     // Do not sample that transient geometry as the visitor's reading position.
     if(view===viewport())remembered=focusPoint()
   }
 }
 function redraw(){if(!paint&&!paused)paint=requestAnimationFrame(render)}
 function setup(reset=false){
   if(signal.aborted||paused)return
   const canHold=desktop&&fits()
   const nextKey=[viewport(),!!canHold,...currently().map(x=>x.offsetHeight)].join(':')
   if(!reset&&!replaced&&nextKey===key){stage?.refresh();redraw();return}
   const nextView=viewport()
   const previous=nextView!==view&&remembered?remembered:focusPoint()
   const active=document.activeElement
   const control=active instanceof HTMLElement&&active.closest('#vista>section')&&active.tabIndex>=0?active:null
   view=nextView
   key=nextKey;replaced=false
   dispose()
   if(!calm()){
     if(canHold)stage=desktop!.mountStage(previous?.id)
     scene=details()
     engraving=score()
     light=daylight()
     if(fine())pointer=eye()
     slides=gallery()
   }else{
     for(const a of document.getAnimations())if(a.effect instanceof KeyframeEffect&&a.effect.target?.closest('#top'))a.cancel()
   }
   if(previous){
     const fixed=stage?.target(previous.id)
     // The open collection can exceed a viewport, so restore its top and
     // tab row instead of inheriting the temporarily centered, clipped pose.
     const y=!stage&&['workshop','services'].includes(previous.id)&&document.querySelector('.all-services[open],#workshop .extension[open]')
       ? Math.max(26,previous.top)
       : previous.held&&!stage?Math.max(24,(innerHeight-el(previous.id).offsetHeight)/2):previous.top
     const delta=el(previous.id).getBoundingClientRect().top-y
     const dest=fixed??scrollY+delta
     if(Math.abs(dest-scrollY)>1)scrollTo({top:dest,behavior:'instant'})
   }
   stage?.refresh()
   // Mounting the sticky stage can sample the old natural-flow Y before the
   // reading hold is restored. Return focus to the genuine active control.
   if(control?.isConnected&&!control.closest('[inert]')&&control.getClientRects().length&&
      (document.activeElement===el('vista')||document.activeElement===el(previous?.id??'top'))){
     control.focus({preventScroll:true})
   }
   render()
 }
 async function profile(){
   const token=++version
   if(fits()&&!desktop){
     try{
       const mod=await import('./stage')
       if(signal.aborted||version!==token)return
       desktop=mod
     }catch{
       page.dataset.stageFallback='natural'
       setup(true)
       return 'fallback_ready'
     }
   }
   if(!signal.aborted&&token===version)setup()
 }
 // Listen for the actual input switch only on an eligible desktop layout.
 // Touch-first phones and tablets never attach the mouse camera.
 let capabilities:AbortController|undefined, lastInput:string|undefined
 function input(e:PointerEvent){
   if(!e.isTrusted)return
   const next=e.pointerType==='mouse'?'mouse':'touch'
   const previous=fine()
   if(page.dataset.input===next)return
   page.dataset.input=lastInput=next
   const enabled=fine()
   if(enabled)page.dataset.brush=''
   else delete page.dataset.brush
   if(previous!==enabled)resize()
 }
 function bindInput(){
   if(desktopLayout()&&(matchMedia(precise).matches||matchMedia(mixed).matches||lastInput)){
     if(lastInput)page.dataset.input=lastInput
     if(fine()&&lastInput==='mouse')page.dataset.brush=''
     else delete page.dataset.brush
     if(capabilities)return
     capabilities=new AbortController()
     for(const name of ['pointermove','pointerdown'] as const){
       window.addEventListener(name,input,{passive:true,capture:true,signal:capabilities.signal})
     }
   }else{
     capabilities?.abort();capabilities=undefined
     delete page.dataset.input;delete page.dataset.brush
   }
 }
 function resize(){
   bindInput()
   cancelAnimationFrame(refresh)
   refresh=requestAnimationFrame(()=>{if(ready&&!signal.aborted&&!paused)void profile()})
 }
 function resume(){
   if(paused)return
   stage?.refresh();redraw()
 }
 const measurements=new ResizeObserver(resize)
 function observe(){
   measurements.disconnect()
   for(const node of [...currently(),el('hero'),el('workshop'),el('cost'),el('faq'),el('closing-scene')])measurements.observe(node)
 }
 const selection=new MutationObserver(records=>{
   for(const record of records){
     const e=record.target
     if(!(e instanceof Element))continue
     if(e.matches('#vista,.samples,.tabs,#service-detail,.phases,.shelf,.work-r,.extension')){
       replaced=true
       if(e.id==='vista')observe()
       resize();return
     }
   }
 })
 async function start(){
   // An interrupted optional chunk must never strand a ready document.
   bindInput()
   const initial=profile()
   let alarm=0
   const timeout=new Promise<string>(resolve=>{
     alarm=window.setTimeout(()=>{
       if(!signal.aborted&&!scene){page.dataset.stageFallback='natural';setup(true)}
       resolve('fallback_ready')
     },6000)
   })
   const runtime=Promise.race([initial,timeout]).finally(()=>clearTimeout(alarm))
   if(!await waiting.begin(runtime)||signal.aborted)return
   ready=true
   setup(true)
   observe()
   selection.observe(main,{subtree:true,childList:true})
   for(const query of events)matchMedia(query).addEventListener('change',resize,{signal})
   window.addEventListener('scroll',redraw,{passive:true,signal})
   window.addEventListener('resize',resize,{passive:true,signal})
   window.addEventListener('pageshow',resume,{signal})
   window.visualViewport?.addEventListener('resize',resize,{passive:true,signal})
   document.addEventListener('studio:paint',redraw,{signal})
   document.addEventListener('focusin',redraw,{signal})
   document.addEventListener('focusout',redraw,{signal})
   window.addEventListener('pagehide',()=>{pointer?.();pointer=undefined;paused=true},{signal})
   window.addEventListener('pageshow',e=>{
     if(e.persisted){paused=false;setup(true)}
   },{signal})
   document.addEventListener('visibilitychange',()=>{
     if(document.hidden){pointer?.();pointer=undefined}
     else {if(!pointer&&fine()&&!calm())pointer=eye();resume()}
   },{signal})
   document.addEventListener('toggle',e=>{
     if(e.target instanceof HTMLDetailsElement)resize()
   },{signal,capture:true})
   document.fonts.addEventListener('loadingdone',resize,{signal})
   if(location.hash)nav.restore()
   const load=performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming|undefined
   const image=document.querySelector<HTMLImageElement>('[data-layer=stele]')
   const cache=image&&performance.getEntriesByName(image.currentSrc).some(entry=>{
     const x=entry as PerformanceResourceTiming
     return x.transferSize===0&&x.decodedBodySize>0
   })
   requestAnimationFrame(()=>{
     if(!signal.aborted)waiting.reveal(load?.type!=='back_forward'&&!cache)
   })
 }
 void start().catch(()=>{
   if(!signal.aborted){
     dispose()
     page.dataset.delivery='static'
     delete page.dataset.boot
   }
 })
 return ()=>{
   lifetime.abort();capabilities?.abort()
   delete page.dataset.input;delete page.dataset.brush
   cancelAnimationFrame(refresh);measurements.disconnect();selection.disconnect()
   dispose();nav.destroy()
   delete page.dataset.coordinator
 }
}
export function Motion(){
 useEffect(mount,[])
 return null
}
