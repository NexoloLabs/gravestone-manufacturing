import {el,write} from './geometry'

/**
 * A moving window reflection is clipped twice: to the silhouette of the actual
 * stone and to the plane of its carved rim. It never projects onto the bronze,
 * the support or the lettering behind the object. No scroll or pointer loop.
 */
export function daylight(){
 const hero=el('hero')
 const face=hero.querySelector<HTMLImageElement>('[data-layer=stele]')!
 const light=hero.querySelector<HTMLElement>('.raking-light')!
 const toggle=el('still') as HTMLButtonElement
 const page=document.documentElement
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
   if(light.dataset.lamp!==state)light.dataset.lamp=state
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
 function brush(e:PointerEvent){
   if(e.pointerType==='mouse'&&matchMedia('(hover:hover) and (pointer:fine)').matches&&!navigator.maxTouchPoints){
     if(!page.hasAttribute('data-brush'))page.dataset.brush=''
   }else delete page.dataset.brush
 }
 window.addEventListener('pointerover',brush,{signal,passive:true})
 window.addEventListener('pointerdown',brush,{signal,passive:true})
 function clear(){delete page.dataset.brush}
 page.addEventListener('pointerleave',clear,{signal})
 window.addEventListener('blur',clear,{signal})
 announce();sync()
 return {sync,destroy(){
   life.abort();within?.disconnect()
   clear();toggle.hidden=true
   delete light.dataset.lamp
   light.style.removeProperty('mask-image')
 }}
}
