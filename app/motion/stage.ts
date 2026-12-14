import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {camera,chapterControls,clamp,el,estimateHold,find,ids,write,type Stage} from './geometry'

/** One continuous background. Only the original foreground objects have tracks.
 *  Native scrolling determines every intermediate pose, in either direction. */
export function mountStage(resumeId:string|undefined,cascade:boolean):Stage{
 gsap.registerPlugin(ScrollTrigger)
 const root=el('sequence'),stage=el('vista'),process=el('process'),bill=el('cost')
 const panels=ids.map(el),steps=panels[2]
 const h=innerHeight,hold=estimateHold(h)
 const {travel,a,b,c,d,stops}=camera(panels.map(e=>e.offsetHeight),h)
 process.style.setProperty('--view',h+'px')
 process.style.setProperty('--travel',travel+'px')
 root.dataset.stage='pinned'
 root.dataset.holds=stops.join(',')
 root.dataset.edges=[a,b,c,d].join(',')
 if(cascade){
   process.style.setProperty('--estimate-hold',hold+'px')
   process.dataset.cascade='cover'
 }
 const track=cascade?process:root
 let origin=track.getBoundingClientRect().top+scrollY
 const width=stage.clientWidth
 const first=(t:number)=>a+(b-a)*t, second=(t:number)=>c+(d-c)*t
 const sheetTop=()=>origin+travel+h-scrollY
 const outgoing=cascade?chapterControls(steps):[]
 const incoming=cascade?chapterControls(bill):[]
 const y=Math.min(h*.038,34)
 // ScrollTrigger samples the old flow position before the new hold is
 // restored. During that synchronous mount keep focus in the same chapter.
 let mounting=true
 const resume=panels.findIndex(p=>p.id===resumeId)
 let last=-1, partial=false,trigger:ScrollTrigger
 let returned:HTMLElement|null=null
 function current(p:number){
   if(mounting&&resume>=0)p=stops[resume]
   const edge=sheetTop()
   const sweeping=cascade&&!mounting&&edge>.5&&edge<h
   const covered=cascade&&(mounting?resumeId==='cost':edge<=.5)
   const between=(p>first(.125)&&p<first(.79))||(p>second(.12)&&p<second(.81))
   const active=covered?4:between?3:p<first(.54)?0:p<second(.54)?1:2
   const changed=active!==last
   if(!changed&&!sweeping&&!partial)return
   last=active;partial=sweeping
   const pane=covered?bill:panels[active]
   if(changed)root.dataset.chapter=pane?.id??'crossing'
   // An action stays usable until its actual focus box meets the moving
   // edge. Do not send Tab to a sliced or fully covered control.
   const billHidden=cascade&&!covered&&(!sweeping||bill.getBoundingClientRect().top>=h)
   const blocked=sweeping?[
     ...outgoing.filter(x=>x.getBoundingClientRect().bottom+5>edge),
     ...incoming.filter(x=>x.getBoundingClientRect().bottom+5>h)
   ]:[]
   const owner=document.activeElement
   if(owner instanceof HTMLElement&&(
     panels.some((p,i)=>i!==active&&p.contains(owner))||
     billHidden&&bill.contains(owner)||blocked.some(x=>x.contains(owner))
   )){
     returned=owner.tabIndex>=0?owner:null
     stage.focus({preventScroll:true})
   }
   panels.forEach((element,i)=>{if(element.inert!==(i!==active))element.inert=i!==active})
   if(cascade){
     if(bill.inert!==billHidden)bill.inert=billHidden
     for(const x of [...outgoing,...incoming]){
       const inert=blocked.includes(x)
       if(x.inert!==inert)x.inert=inert
     }
   }
   if(document.activeElement===stage){
     if(returned&&!returned.closest('[inert]')&&returned.isConnected){
       returned.focus({preventScroll:true});returned=null
     }else if(pane&&(changed||!sweeping)){
       pane.focus({preventScroll:true});returned=null
     }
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
   // The two flanks open out along the arc. Withdraw the middle stone as
   // a whole: a cropped base must never be left floating above the gold.
   exit('#variants>.side-label',first(.09),first(.25))
   exit('.wide .model-head, #model-explain>.pill',first(.09),first(.21))
   exit('.wide .explanation, #variants>.notice',first(.085),first(.235))
   exit('[data-layer=arc]',first(.18),first(.58),{scaleX:.80,transformOrigin:'50% 80%'})
   const mounts=query('.wide button[data-model]')
   // Measure the actual lettering, before setting its entrance pose.
   // Particularly on compact notebooks the flanks must clear its baseline.
   const clearTo=el('services-title').getBoundingClientRect().bottom+Math.min(20,.02*h)
   for(const node of mounts){
     const x=node.offsetLeft+node.offsetWidth/2
     const axis=clamp(x/width-.5,-.4,.4)
     const middle=Math.abs(axis)<.085
     const mount=node.querySelector('.mini-mount')!
     const open=middle?.15:.19,closed=middle?.39:.57
     const room=Math.max(0,clearTo-mount.getBoundingClientRect().top)
     if(!middle)tl.to(mount,{y:Math.max(room,y*.47),duration:first(.28)-first(.145)},first(.145))
     tl.to(mount,{
       x:middle?0:Math.round(width*axis*.51),
       ...(middle?{y:Math.max(room,y*1.52)}:{}),scale:middle?.75:.89,transformOrigin:'50% 92%',
       duration:first(closed)-first(open)
     },first(open))
     exit(mount,first(middle?.24:.37),first(closed))
     for(const label of node.querySelectorAll('.caption,.example'))exit(label,first(.10),first(.23))
   }
   // The countersign is already a complete word as the central slot opens.
   // The carved sprig rises from its root; the ink line restores the tabs.
   enter('#services-title',first(.25),first(.405),{scale:.93,y:-y*.55,transformOrigin:'30% 90%'})
   enter('#services>.side-label',first(.55),first(.72))
   const tabs=query('#services .tabs button')
   tl.fromTo(stage,{'--rule-in':0},{'--rule-in':1,duration:first(.74)-first(.43)},first(.43))
   tl.fromTo(stage,{'--twig-lines':0},{'--twig-lines':1,duration:first(.78)-first(.52)},first(.52))
   enter('.relief',first(.39),first(.485))
   tl.fromTo('.relief',{'--unfold':'32%',rotation:-11,scale:.86,transformOrigin:'27% 93%'},
     {'--unfold':'100%',rotation:0,scale:1,duration:first(.72)-first(.39)},first(.39))
   enter('#services .tabs button,.all-services',first(.59),first(.75))
   enter('.work-l,.work-r',first(.59),first(.78))
   enter('#service-detail>.notice',first(.66),first(.79))
   // Second handoff: the sprig gives way to a vertical spine, on which
   // each pair of number + description stays typeset as a single unit.
   exit('.work-l,.work-r,#service-detail>.notice',second(.08),second(.225))
   exit('.all-services,#services>.side-label',second(.09),second(.23))
   for(const tab of tabs)exit(tab,second(.095),second(.24))
   tl.to(stage,{'--rule-in':0,duration:second(.33)-second(.10)},second(.10))
   tl.to(stage,{'--twig-lines':0,duration:second(.32)-second(.10)},second(.10))
   exit('#services-title',second(.10),second(.23),{scale:.94,y:-y*.62})
   tl.to('.relief',{x:-Math.round(width*.065),y:y*.33,scale:.77,rotation:-14,transformOrigin:'27% 93%',
     duration:second(.54)-second(.20)},second(.20))
   exit('.relief',second(.405),second(.54))
   const stem=query('#workshop .shelf>.phases')[0]
   tl.fromTo(stem,{'--line-end':0,'--line-show':1,borderLeftColor:'transparent'},
     {'--line-end':1,'--line-show':0,borderLeftColor:getComputedStyle(stem).borderLeftColor,duration:second(.79)-second(.23)},second(.23))
   const rows=query('#workshop .shelf>.phases li')
   rows.forEach((row,i)=>{
     const j=i/Math.max(1,rows.length-1)
     const start=second(.23+.36*j)
     tl.fromTo(row,{'--point':0,opacity:0},{'--point':1,opacity:1,duration:second(.35+.16*j+.25*j*j)-start},start)
   })
   enter('#workshop .eyebrow,#workshop-title',second(.5),second(.645))
   enter('#workshop .under,#workshop .shelf>.notice,#workshop summary',second(.665),second(.81))
   trigger=ScrollTrigger.create({
     trigger:track,animation:tl,scrub:true,start:'top top',end:()=>'+='+travel,
     onUpdate:self=>current(self.progress),
     onRefresh:self=>{origin=track.getBoundingClientRect().top+scrollY;current(self.progress)}
   })
   current(trigger.progress)
 },stage)
 mounting=false
 return {
   target(id,pose){
     if(cascade){
       if(pose?.cover!=null&&pose.cover<1)return origin+travel+h*pose.cover
       // Keep the moment after release on a responsive resize; do not
       // send a reader already moving down the ledger back into its hold.
       if(id==='cost'&&pose?.released!=null)return origin+travel+h+hold+pose.released
       if(pose?.cover===1||id==='cost')return origin+travel+h+hold*.5
     }
     const node=document.getElementById(id)
     const i=panels.findIndex(p=>p===node||!!node&&p.contains(node))
     return i<0?null:origin+stops[i]*travel
   },
   reading(){
     const p=(scrollY-origin)/travel
     if(p<0)return null
     if(cascade&&p>=1){
       const edge=sheetTop()
       if(edge>=-hold){
         const cover=clamp(1-edge/h)
         return {id:cover<.5?'workshop':'cost',cover}
       }
       const released=-edge-hold
       if(released<h&&bill.getBoundingClientRect().bottom>h*.20)return {id:'cost',released}
     }
     if(p>=1)return null
     const chapter=root.dataset.chapter
     const index=stops.reduce((n,x,i)=>Math.abs(x-p)<Math.abs(stops[n]-p)?i:n,0)
     return {id:chapter&&chapter!=='crossing'&&chapter!=='cost'?chapter:ids[index]}
   },
   update(){current(trigger.progress)},
   refresh(){
     trigger.refresh()
     trigger.update()
     current(trigger.progress)
   },
   destroy(){
     context.revert()
     for(const p of [...panels,bill,...outgoing,...incoming])p.inert=false
     for(const k of ['stage','holds','edges','chapter'])delete root.dataset[k]
     delete process.dataset.cascade
     for(const k of ['--view','--travel','--estimate-hold'])process.style.removeProperty(k)
     write(stage,'--wash','');write(stage,'--rule-in','');write(stage,'--twig-lines','')
   }
 }
}
