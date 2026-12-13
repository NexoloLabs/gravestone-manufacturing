import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {camera,clamp,el,find,ids,write,type Stage} from './geometry'

/** One continuous background. Only the original foreground objects have tracks.
 *  Native scrolling determines every intermediate pose, in either direction. */
export function mountStage():Stage{
 gsap.registerPlugin(ScrollTrigger)
 const root=el('sequence'), stage=el('vista')
 const panels=ids.map(el)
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
 let returned:HTMLElement|null=null
 function current(p:number){
   const between=(p>first(.22)&&p<first(.89))||(p>second(.19)&&p<second(.91))
   const active=between?3:p<first(.54)?0:p<second(.54)?1:2
   if(active===last)return
   last=active
   root.dataset.chapter=panels[active]?.id??'crossing'
   // A wheel gesture can cross a scene while a control still owns focus.
   // First hand focus to the visible group. Do not let inert drop it on
   // <body>, and never enable a control on a partially exposed chapter.
   const owner=document.activeElement
   if(owner instanceof HTMLElement&&panels.some((pane,i)=>i!==active&&pane.contains(owner))){
     if(owner.tabIndex>=0)returned=owner
     stage.focus({preventScroll:true})
   }
   panels.forEach((element,i)=>{element.inert=i!==active})
   const pane=panels[active]
   if(pane&&document.activeElement===stage){
     const target=returned&&pane.contains(returned)?returned:pane
     returned=null
     target.focus({preventScroll:true})
   }
 }
 const context=gsap.context(()=>{
   const tl=gsap.timeline({paused:true,defaults:{ease:'power1.inOut'}})
   // Keep normalization independent of the last text track.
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
     const delta=Math.abs(axis)<.085?.285:axis<0?.1:.14
     const mount=node.querySelector('.mini-mount')!
     exit(mount,first(delta),first(.56+delta),{
       x:left(axis*.43),y:Math.abs(axis)<.085?y:-y*.55,
       clipPath:Math.abs(axis)<.085?'inset(74% 0% 0% 0%)':'inset(0% 0% 0% 0%)'})
     for(const label of node.querySelectorAll('.caption,.example'))exit(label,first(delta*.6),first(.31+delta),{y:.4*y})
   }
   // The arc closes while the new heading opens along the upper edge.
   enter('#services-title',first(.355),first(.624),{clipPath:'inset(0% 85% 0% 0%)'})
   enter('#services>.side-label',first(.46),first(.82))
   const tabs=query('#services .tabs button')
   tabs.forEach((tab,i)=>{
     const j=i/Math.max(1,tabs.length-1)
     const begin=first(.56+.10*j)
     tl.from(tab,{y:y*.5,opacity:0,duration:first(.76+.08*j)-begin},begin)
   })
   tl.fromTo(stage,{'--rule-in':0},{'--rule-in':1,duration:first(.71)-first(.44)},first(.44))
   tl.fromTo(stage,{'--twig-lines':0},{'--twig-lines':1,duration:first(.89)-first(.65)},first(.65))
   enter('.all-services',first(.67),first(.84))
   enter('.relief',first(.53),first(.86),{x:-y*1.12,y:y*1.55})
   tl.fromTo('.relief',{'--unfold':'4%'},{'--unfold':'100%',duration:first(.86)-first(.53)},first(.53))
   enter('.work-l h3,.work-l p',first(.67),first(.86),{x:-y*.74})
   enter('.work-r .pager',first(.62),first(.88),{y:-y*.74})
   enter('.work-r .dots',first(.70),first(.91))
   enter('.work-r h3,.work-r p',first(.68),first(.94),{x:y*.82})
   enter('.work-l .pill,#service-detail>.notice',first(.77),b,{y:y*.38})
   // 02 → 03: the gilded relief gives up its baseline to the progress
   // rule. Separate destinations for lettering, tabs, dots and captions.
   exit('#service-detail>.notice,.work-l .pill',c,second(.19),{y:-.38*y})
   exit('.work-r .dots,.work-r .pager',second(.015),second(.23),{y:-.48*y})
   exit('.work-r h3,.work-r p',second(.03),second(.26),{x:y*.70})
   exit('.work-l h3,.work-l p',second(.045),second(.31),{x:-y*.74})
   exit('.all-services,#services>.side-label',c,second(.25))
   tabs.forEach((tab,i)=>{
     const j=i/Math.max(1,tabs.length-1)
     exit(tab,second(.065+.09*j),second(.28+.09*j),{y:-.43*y})
   })
   tl.to(stage,{'--rule-in':0,duration:second(.38)-second(.09)},second(.09))
   tl.to(stage,{'--twig-lines':0,duration:second(.34)-second(.10)},second(.10))
   exit('#services-title',second(.12),second(.40),{clipPath:'inset(0% 0% 0% 100%)'})
   exit('.relief',second(.36),second(.71),{x:-y*1.16,y:-y*.53,'--unfold':'4%'})
   enter('#workshop .eyebrow',second(.25),second(.46),{x:-.53*y})
   enter('#workshop-title',second(.285),second(.54),{clipPath:'inset(-2% 83% -2% -2%)',x:-y*.58})
   enter('#workshop .under',second(.45),second(.72),{y:.52*y})
   const stem=query('#workshop .shelf>.phases')[0]
   tl.fromTo(stem,{'--line-end':0,'--line-show':.82,borderLeftColor:'transparent'},
     {'--line-end':1,'--line-show':0,borderLeftColor:getComputedStyle(stem).borderLeftColor,duration:second(.91)-second(.40)},second(.40))
   const rows=query('#workshop .shelf>.phases li')
   rows.forEach((row,i)=>{
     const j=i/Math.max(1,rows.length-1)
     const start=second(.4+.26*j)
     tl.fromTo(row,{'--point':0},{'--point':1,duration:second(.55+.27*j)-start},start)
     const key='#workshop .shelf>.phases li:nth-child('+(i+1)+')'
     enter(key+' .num',start,second(.65+.22*j),{x:-.63*y})
     enter(key+' h3',second(.43+.28*j),second(.63+.25*j),{x:.47*y})
     enter(key+' p',second(.47+.27*j),second(.71+.23*j),{x:.83*y})
   })
   enter('#workshop .shelf>.notice,#workshop summary',second(.79),d,{y:.44*y})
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
