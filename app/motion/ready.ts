import {calm,el,find} from './geometry'

type Status='pending'|'loading'|'decoded_or_ready'|'fallback_ready'|'failed'
const within=<T,>(kind:string,promise:Promise<T>,limit=7000)=>new Promise<T>((resolve,reject)=>{
 const alarm=window.setTimeout(()=>reject(Error('Timeout: '+kind)),limit)
 promise.then(value=>{clearTimeout(alarm);resolve(value)},e=>{clearTimeout(alarm);reject(e)})
})

const frame=()=>new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()))
async function decode(img:HTMLImageElement){
 if(img.decode)await img.decode()
 else if(!img.complete)await new Promise<void>((pass,fail)=>{
   img.addEventListener('load',()=>pass(),{once:true})
   img.addEventListener('error',fail,{once:true})
 })
 if(!img.naturalWidth||!img.complete)throw Error('Missing layer: '+img.dataset.layer)
}

async function imageReady(img:HTMLImageElement):Promise<Status>{
 img.loading='eager'
 const source=img.currentSrc
 let state:Status='decoded_or_ready'
 try{await within('decode',decode(img),6500)}
 catch{
   if(source&&source!==img.currentSrc)await within('new source',decode(img))
   else{
     const original=img.dataset.original
     if(!original||img.dataset.retried)throw Error('No image fallback')
     img.dataset.retried='true'
     img.removeAttribute('srcset');img.removeAttribute('sizes')
     img.src=original
     await within('original',decode(img),4000)
     state='fallback_ready'
   }
 }
 img.dataset.quality='full'
 if(img.isConnected)document.dispatchEvent(new Event('studio:paint'))
 return state
}

async function typeReady(){
 const text='Гранит Ёж 12 м² ₽ Latin'
 const probes=['.lead','#hero-request','.intro p:last-of-type']
 await Promise.all(probes.map(async selector=>{
   const style=getComputedStyle(document.querySelector(selector)!)
   const spec=style.fontWeight+' 24px '+style.fontFamily.split(',')[0]
   const matches=await document.fonts.load(spec,text)
   if(!matches.length||!matches.every(x=>x.status==='loaded')||!document.fonts.check(spec,text))throw Error('Typography')
 }))
 await document.fonts.ready
}

async function previews(){
 const sources=new Set<string>()
 for(const img of find<HTMLImageElement>('img[data-shape]:not([data-quality=full])')){
   if(img.closest('#hero,#masthead'))continue
   const css=getComputedStyle(img).backgroundImage
   const url=css.match(/url\(["']?(data:image\/webp;base64,[A-Za-z0-9+/=]+)["']?\)/)?.[1]
   if(!url)throw Error('Missing preview: '+img.dataset.shape)
   sources.add(url)
 }
 await Promise.all([...sources].map(src=>{
   const img=new Image()
   img.src=src
   return decode(img)
 }))
}

function hydrate(){
 return new Promise<void>(pass=>{
  const d=el('request-panel')
  if(d.dataset.interactive)return pass()
  const check=new MutationObserver(()=>{if(d.dataset.interactive){check.disconnect();pass()}})
  check.observe(d,{attributes:true,attributeFilter:['data-interactive']})
 })
}

export function prepare(signal:AbortSignal){
 const root=document.documentElement,veil=el('veil')
 const status=veil.querySelector<HTMLElement>('[role=status]')!
 const error=veil.querySelector<HTMLElement>('[role=alert]')!
 const poster=veil.querySelector<HTMLElement>('.thread i')!
 const ledger=new Map<string,Status>()
 const decoded=new WeakMap<HTMLImageElement,string>()
 const pending=new WeakMap<HTMLImageElement,Promise<Status>>()
 const tracked=new WeakSet<HTMLImageElement>()
 root.dataset.coordinator='active';root.dataset.previews=''
 error.querySelector('button')!.addEventListener('click',()=>location.reload(),{signal})
 function decodeOnce(img:HTMLImageElement){
   if(decoded.get(img)===img.currentSrc&&img.complete&&img.naturalWidth)return Promise.resolve('decoded_or_ready' as Status)
   let task=pending.get(img)
   if(!task){
     const key='layer:'+img.dataset.layer
     ledger.set(key,'loading')
     task=imageReady(img).then(value=>{
       decoded.set(img,img.currentSrc)
       ledger.set(key,value)
       return value
     }).catch(e=>{ledger.set(key,'failed');throw e}).finally(()=>pending.delete(img))
     pending.set(img,task)
   }
   return task
 }
 const lazy=(img:HTMLImageElement)=>decodeOnce(img).catch(()=>{
   // Keep its genuine small static view; a failed layer cannot drive motion.
   img.dataset.quality='preview'
 })
 const io=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(entries=>{
   for(const e of entries)if(e.isIntersecting){
     io!.unobserve(e.target);void lazy(e.target as HTMLImageElement)
   }
 },{rootMargin:'140% 0px'}):null
 function watch(){
   for(const img of find<HTMLImageElement>('img[data-layer]')){
     if(tracked.has(img))continue
     tracked.add(img)
     const changed=()=>{if(!pending.has(img)&&decoded.get(img)!==img.currentSrc)void lazy(img)}
     img.addEventListener('load',changed,{signal})
     img.addEventListener('error',changed,{signal})
     if(io)io.observe(img);else changed()
   }
 }
 const mutation=new MutationObserver(records=>{
   if(records.some(r=>Array.from(r.addedNodes).some(n=>n instanceof Element&&(
     n instanceof HTMLImageElement||n.querySelector('img[data-layer]')))))watch()
 })
 signal.addEventListener('abort',()=>{io?.disconnect();mutation.disconnect()},{once:true})
 async function begin(runtime:Promise<unknown>){
   const landing=document.getElementById(location.hash.slice(1))
   function mandatory(){
     return find<HTMLImageElement>('img[data-layer]').filter(img=>{
       if(img.closest('#hero,#masthead')||landing?.contains(img)&&landing!==el('top'))return true
       const rect=img.getBoundingClientRect()
       return rect.top<innerHeight&&rect.bottom>0&&rect.width>0
     })
   }
   const jobs=new Map<string,Promise<unknown>>([
     ['fonts',within('fonts',typeReady(),10000)],
     ['hydration',within('hydration',hydrate())],
     ['static',within('static',previews())],
     ['runtime',runtime],
   ])
   for(const img of mandatory())jobs.set('layer:'+img.dataset.layer,decodeOnce(img))
   let n=0
   function advance(){
     if(!signal.aborted)poster.style.setProperty('--ready',String(++n/(jobs.size+1)))
   }
   try{
     await Promise.all([...jobs].map(async([name,job])=>{
       if(!ledger.has(name))ledger.set(name,'loading')
       try{
         const value=await job
         ledger.set(name,value==='fallback_ready'?'fallback_ready':'decoded_or_ready')
         advance()
       }catch(e){ledger.set(name,'failed');throw e}
     }))
     if(signal.aborted)return false
     // A resize (or a restored fragment) may have changed currentSrc in flight.
     await frame()
     await Promise.all(mandatory().map(decodeOnce))
     if(signal.aborted)return false
     watch();mutation.observe(el('top'),{subtree:true,childList:true})
     return true
   }catch{
     if(!signal.aborted){
       status.setAttribute('aria-busy','false')
       status.hidden=true;error.hidden=false;root.dataset.boot='failed'
       error.querySelector('button')!.focus()
     }
     return false
   }
 }
 function reveal(entrance:boolean){
   status.setAttribute('aria-busy','false')
   poster.style.setProperty('--ready','1')
   root.dataset.delivery=Array.from(ledger.values()).includes('fallback_ready')?'fallback':'ready'
   delete root.dataset.boot
   performance.mark('workshop:available')
   if(!entrance||calm()||scrollY>4||!!location.hash||document.hidden)return
   const letters=find('#headline img')
   const animations=letters.map((letter,i)=>letter.animate(
     [{opacity:.54,clipPath:'inset(0 11% 0 0)'},{opacity:1,clipPath:'inset(0 0% 0 0)'}],
     {duration:420+80*i,easing:'cubic-bezier(.18,.68,.26,1)'}))
   const settle=()=>animations.forEach(a=>a.cancel())
   for(const name of ['scroll','pagehide','pointerdown','keydown','resize']){
     window.addEventListener(name,settle,{signal,once:true,passive:true})
   }
   signal.addEventListener('abort',settle,{once:true})
 }
 return {begin,reveal}
}
