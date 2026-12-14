import {el,write} from './geometry'

/**
 * One studio key for the face, raking edge, bronze and receiving plane.
 * Keep the same animation phase when the lamp is stopped or leaves the view.
 * The mask is the actual decoded transparent stone, not an estimated path.
 */
export function daylight(){
 const hero=el('hero')
 const face=hero.querySelector<HTMLImageElement>('[data-layer=stele]')!
 const light=hero.querySelector<HTMLElement>('.raking-light')!
 const toggle=el('still') as HTMLButtonElement
 const life=new AbortController(), {signal}=life
 const scene=hero.querySelector<HTMLElement>('.scene')!
 let visible=true,leaving=false
 function sync(){
   const src=face.currentSrc
   const active=!!src&&face.dataset.quality==='full'&&face.complete&&!!face.naturalWidth
   const stopped=toggle.getAttribute('aria-pressed')==='true'
   const idle=active&&!leaving&&visible&&!document.hidden&&!stopped&&
     !document.querySelector('dialog[open],textarea:focus,input:focus,select:focus')&&
     scrollY<Math.max(28,scene.clientHeight*.09)
   toggle.hidden=!active
   if(active)write(light,'mask-image','url("'+src+'")')
   const state=idle?'run':active?'rest':'off'
   if(light.dataset.lamp!==state){
     light.dataset.lamp=state
     scene.dataset.exposure=state
   }
 }
 function announce(){
   toggle.title=toggle.getAttribute('aria-pressed')==='true'?'Возобновить свет на камне':'Остановить свет на камне'
 }
 toggle.addEventListener('click',()=>{
   toggle.setAttribute('aria-pressed',String(toggle.getAttribute('aria-pressed')!=='true'))
   announce();sync()
 },{signal})
 document.addEventListener('visibilitychange',sync,{signal})
 document.addEventListener('focusin',sync,{signal})
 document.addEventListener('focusout',sync,{signal})
 document.addEventListener('toggle',sync,{signal,capture:true})
 document.addEventListener('studio:paint',sync,{signal})
 window.addEventListener('pagehide',()=>{leaving=true;sync()},{signal})
 window.addEventListener('pageshow',()=>{leaving=false;sync()},{signal})
 const within=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(entries=>{
   visible=entries[entries.length-1].isIntersecting;sync()
 }):null
 within?.observe(face)
 announce();sync()
 return {sync,destroy(){
   life.abort();within?.disconnect()
   toggle.hidden=true
   delete light.dataset.lamp
   delete scene.dataset.exposure
   light.style.removeProperty('mask-image')
 }}
}
