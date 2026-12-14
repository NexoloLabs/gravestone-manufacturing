import {calm,chapterControls,clamp,el,ids,smooth,type Stage} from './geometry'

let navigate:((id:string)=>void)|undefined
export function visit(id:string){
 if(navigate)navigate(id)
 else location.hash=id
}

export function links(scene:()=>Stage|undefined){
 const listeners=new AbortController(), {signal}=listeners
 let frame=0,restoreFrame=0
 const cancel=()=>{
   cancelAnimationFrame(frame);cancelAnimationFrame(restoreFrame)
   frame=restoreFrame=0
 }
 const root=document.documentElement
 function coordinate(id:string){
   const target=el(id)
   if(!target)return 0
   const point=scene()?.target(id)
   if(point!=null)return point
   const margin=parseFloat(getComputedStyle(target).scrollMarginTop)||0
   return clamp(target.getBoundingClientRect().top+scrollY-margin,0,Math.max(0,root.scrollHeight-innerHeight))
 }
 function jump(id:string,instant:boolean){
   const target=el(id)
   if(!target)return
   cancel()
   const from=scrollY,begin=performance.now(),length=Math.abs(coordinate(id)-from)
   const duration=instant||calm()||length<2?0:clamp(Math.sqrt(length)*12,190,690)
   function go(t:number){
     const u=duration?clamp((t-begin)/duration):1
     scrollTo({top:from+(coordinate(id)-from)*smooth(u),behavior:'instant'})
     if(u<1)frame=requestAnimationFrame(go)
     else frame=requestAnimationFrame(()=>{
       frame=0
       if(!document.querySelector('dialog[open]'))target.focus({preventScroll:true})
     })
   }
   go(begin)
 }
 navigate=(id:string)=>{
   if(!el(id))return
   if(location.hash!=='#'+id)history.pushState(history.state,'','#'+id)
   jump(id,false)
 }
 const restore=()=>{
   cancel()
   const id=location.hash.slice(1)||'top'
   restoreFrame=requestAnimationFrame(()=>jump(id,true))
 }
 document.addEventListener('click',e=>{
   if(e.defaultPrevented||e.button||e.metaKey||e.shiftKey||e.ctrlKey||e.altKey||!(e.target instanceof Element))return
   const a=e.target.closest<HTMLAnchorElement>('a[href^="#"]')
   if(!a||!a.hash||!el(a.hash.slice(1)))return
   e.preventDefault();visit(a.hash.slice(1))
 },{signal})
 for(const name of ['wheel','touchstart','pointerdown','keydown','resize']){
   window.addEventListener(name,cancel,{passive:true,capture:true,signal})
 }
 for(const name of ['popstate','hashchange'])window.addEventListener(name,restore,{signal})
 // Tab moves naturally within each chapter and can cross an inert boundary.
 document.addEventListener('keydown',e=>{
   const active=document.activeElement,stage=scene()
   if(!stage||e.key!=='Tab'||!(active instanceof HTMLElement))return
   const chapters:string[]=stage.target('cost')!=null?[...ids,'cost']:[...ids]
   if(active.id==='vista'){
     const options=chapters.filter(id=>e.shiftKey?stage.target(id)!<scrollY-1:stage.target(id)!>scrollY+1)
     const point=e.shiftKey?options.at(-1):options[0]
     if(point){e.preventDefault();jump(point,true)}
     return
   }
   const chapter=active.closest<HTMLElement>('#vista > section,#cost')
   if(!chapter)return
   const i=chapters.indexOf(chapter.id)
   if(i<0)return
   const controls=chapterControls(chapter).filter(x=>!x.closest('[inert]'))
   const next=chapters[i+(e.shiftKey?-1:1)]
   if(!next||(!e.shiftKey&&active!==controls.at(-1))||(e.shiftKey&&active!==controls[0]&&active!==chapter))return
   e.preventDefault()
   jump(next,true)
   if(e.shiftKey||next==='cost')requestAnimationFrame(()=>{
     const choices=chapterControls(el(next)).filter(x=>!x.closest('[inert]'))
     const target=e.shiftKey?choices.at(-1):choices[0]
     target?.focus({preventScroll:true})
   })
 },{signal})
 return {restore,destroy(){cancel();listeners.abort();navigate=undefined}}
}
