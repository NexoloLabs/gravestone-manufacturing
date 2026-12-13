import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {camera,clamp,el,find,ids,write,type Stage} from './geometry'

/** One continuous background. Only the original foreground objects have tracks.
 *  Native scrolling determines every intermediate pose, in either direction. */
export function mountStage():Stage{
 gsap.registerPlugin(ScrollTrigger)
 const root=el('sequence'), stage=el('vista')
 const [variants,layout,work]=ids.map(el)
 const panels=[variants,layout,work]
 const h=innerHeight
 const {travel,a,b,c,d,stops}=camera(panels.map(e=>e.offsetHeight),h)
 root.style.setProperty('--view',h+'px')
 root.style.setProperty('--travel',travel+'px')
 root.dataset.stage='pinned'
 root.dataset.holds=stops.join(',')
 root.dataset.edges=[a,b,c,d].join(',')
 const first=(t:number)=>a+(b-a)*t, second=(t:number)=>c+(d-c)*t
 const left=(t:number)=>Math.round(t*root.clientWidth)
 const y=Math.min(h*.038,34)
 let last=-1, trigger:ScrollTrigger
 function current(p:number){
   const between=(p>first(.22)&&p<first(.89))||(p>second(.19)&&p<second(.91))
   const active=between?3:p<first(.54)?0:p<second(.54)?1:2
   if(active===last)return
   last=active
   root.dataset.chapter=panels[active]?.id??'crossing'
   panels.forEach((element,i)=>{element.inert=i!==active})
 }
 const context=gsap.context(()=>{
   const tl=gsap.timeline({paused:true,defaults:{ease:'power1.inOut'}})
   // Keep normalization independent of the last drawing track.
   tl.to({n:0},{n:1,duration:1,ease:'none'},0)
   const query=(selector:string)=>find<HTMLElement>(selector,stage)
   const exit=(target:string|Element,from:number,to:number,pose:gsap.TweenVars={})=>{
     const items=typeof target==='string'?query(target):[target]
     if(items.length)tl.to(items,{opacity:0,...pose,duration:to-from},from)
   }
   const enter=(selector:string,from:number,to:number,pose:gsap.TweenVars={})=>{
     const items=query(selector)
     if(items.length)tl.from(items,{opacity:0,...pose,duration:to-from,immediateRender:true},from)
   }
   tl.fromTo(stage,{'--wash':'0%'},{'--wash':'-3%',duration:b-a},a)
     .to(stage,{'--wash':'5%',duration:d-c},c)
   exit('#variants>.side-label',a,first(.31))
   exit('.wide .model-head, #model-explain>.pill',a,first(.29),{y:-.44*y})
   exit('.wide .explanation>div:first-of-type',first(.02),first(.30),{x:-.6*y})
   exit('.wide .explanation>div:last-of-type',first(.055),first(.35),{x:.6*y})
   exit('#variants>.notice',a,first(.23))
   exit('[data-layer=arc]',first(.05),first(.47),{clipPath:'inset(0% 50% 0% 50%)'})
   const mounts=query('.wide button[data-model]')
   for(const node of mounts){
     const x=node.offsetLeft+node.offsetWidth/2
     const axis=clamp(x/root.clientWidth-.5,-.4,.4)
     const delta=Math.abs(axis)<.085?.26:axis<0?.1:.14
     const mount=node.querySelector('.mini-mount')!
     exit(mount,first(delta),first(.56+delta),{
       x:left(axis*.43),y:Math.abs(axis)<.085?y:-y*.55,
       clipPath:Math.abs(axis)<.085?'inset(74% 0% 0% 0%)':'inset(0% 0% 0% 0%)'})
     for(const label of node.querySelectorAll('.caption,.example'))exit(label,first(delta*.6),first(.31+delta),{y:.4*y})
   }
   // Outline first, then the actual layout and controls. The matched-state
   // mechanism lives inside these groups and never has to drive the scene.
   enter('#inscription>.side-label',first(.45),first(.73))
   const paths=find<SVGPathElement>('.scheme path',stage)
   paths.forEach((path,i)=>{
     const offset=first(.28+.14*i)
     // The SVG is calibrated to pathLength=1. Rounding CSS px would
     // convert both strokes into a single jump at 50% progress.
     tl.fromTo(path,{strokeDasharray:'1',strokeDashoffset:1},{autoRound:false,strokeDashoffset:0,ease:'power1.out',duration:first(.81+.09*i)-offset},offset)
     tl.to(path,{autoRound:false,strokeDashoffset:-1,duration:second(.67)-second(.21+.06*i)},second(.21+.06*i))
   })
   enter('.scheme [data-field]',first(.61),first(.88))
   enter('.configure h2',first(.45),first(.77),{y,clipPath:'inset(0% 0% 22% 0%)'})
   enter('.configure .choices,.configure .reserve',first(.67),first(.91),{x:y*.61})
   enter('.configure [role=status]',first(.72),first(.94))
   enter('.configure .pill,.configure .notice',first(.78),b,{y:y*.38})
   exit('.configure .choices,.configure .reserve',c,second(.32),{x:y*.56})
   exit('.configure [role=status],.configure .notice',c,second(.27))
   exit('.configure .pill',second(.02),second(.31),{y:y*.44})
   exit('.configure h2',second(.10),second(.41),{x:y})
   exit('#inscription>.side-label',second(.05),second(.37))
   exit('.scheme [data-field]',second(.12),second(.36))
   enter('#services-title',second(.22),second(.57),{clipPath:'inset(0% 85% 0% 0%)'})
   enter('#services>.side-label',second(.46),second(.82))
   const tabs=query('#services .tabs button')
   tabs.forEach((tab,i)=>{
     const j=i/Math.max(1,tabs.length-1)
     const begin=second(.43+.12*j)
     tl.from(tab,{y:y*.5,opacity:0,duration:second(.65+.09*j)-begin},begin)
   })
   tl.fromTo(stage,{'--rule-in':0},{'--rule-in':1,duration:second(.71)-second(.44)},second(.44))
   tl.fromTo(stage,{'--twig-lines':0},{'--twig-lines':1,duration:second(.89)-second(.65)},second(.65))
   enter('.all-services',second(.67),second(.84))
   enter('.relief',second(.33),second(.83),{x:-y*1.12,y:y*1.55})
   tl.fromTo('.relief',{'--unfold':'4%'},{'--unfold':'100%',duration:second(.83)-second(.33)},second(.33))
   enter('.work-l h3,.work-l p',second(.60),second(.86),{x:-y*.74})
   enter('.work-r .pager',second(.62),second(.88),{y:-y*.74})
   enter('.work-r .dots',second(.70),second(.91))
   enter('.work-r h3,.work-r p',second(.68),second(.94),{x:y*.82})
   enter('.work-l .pill,#service-detail>.notice',second(.77),d,{y:y*.38})
   trigger=ScrollTrigger.create({
     trigger:root,animation:tl,scrub:true,start:'top top',end:()=>'+='+travel,
     onUpdate:self=>current(self.progress),onRefresh:self=>current(self.progress)
   })
   current(trigger.progress)
 },stage)
 const top=()=>root.getBoundingClientRect().top+scrollY
 return {
   target(id){
     const node=document.getElementById(id)
     const i=panels.findIndex(p=>p===node||!!node&&p.contains(node))
     return i<0?null:top()+stops[i]*travel
   },
   refresh(){
     trigger.refresh()
     trigger.update()
     current(trigger.progress)
   },
   destroy(){
     context.revert()
     for(const p of panels)p.inert=false
     for(const k of ['stage','holds','edges','chapter'])delete root.dataset[k]
     for(const k of ['--view','--travel'])root.style.removeProperty(k)
     write(stage,'--wash','');write(stage,'--rule-in','');write(stage,'--twig-lines','')
   }
 }
}
