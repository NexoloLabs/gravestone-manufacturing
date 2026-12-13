import {clamp,el,find,fine,range,write} from './geometry'

/** Text, relief and marginalia run on separate reversible tracks. Values
 * are sampled from line boxes, not section percentages. x is the only axis
 * changed on the measured nodes, so the y sample is independent of its pose.
 * Rows are re-bound by DOM identity when content or a collection changes. */
type Part={
 node:HTMLElement;role:string;adjust:number;sheet:boolean;last:string
 model:HTMLElement|null;disclosure:HTMLDetailsElement|null
}
type Sample={incoming:number;outgoing:number}

export function score(){
 const held=!!el('sequence').dataset.stage
 const precise=fine()
 const parts:Part[]=[]
 const hero=el('hero')
 const ledger=el('cost')
 const steps=el('workshop')
 const end=el('colophon')
 const world=el('top')
 const rules=world.querySelector<HTMLElement>('.grid-lines')!
 const junctions=[el('services'),steps,ledger,el('faq'),el('contacts'),end]
 const sightLine=el('services')
 const signed=new Set<HTMLElement>()
 let shifted=0
 function phrase(role:string,selector:string,delay=0){
   const nodes=find<HTMLElement>(selector,world)
   for(const node of nodes){
     if(signed.has(node))continue
     node.dataset.phrase=role
     signed.add(node)
     parts.push({node,role,adjust:delay,sheet:steps.contains(node),last:'',
       model:node.closest<HTMLElement>('button[data-model]'),
       disclosure:node.closest<HTMLDetailsElement>('details')})
   }
 }
 // The desktop timeline handles the two interior changes of set. The first
 // notes still have an entrance, and the final notes a release beyond it.
 phrase('edge','#variants>.side-label,.wide .model-head:not(:empty)')
 phrase('label','.wide .samples .caption,.wide .samples .example',.026)
 phrase('tally','.wide .explanation h3',.01)
 phrase('line','.wide .explanation p',.032)
 phrase('button','#model-explain .pill',.03)
 phrase('footnote','#variants>.notice')
 if(!held){
   phrase('edge','#services>.side-label')
   phrase('tab','.tabs button,.all-services button')
   phrase('edge','.all-services summary')
   phrase('work','.work-l h3,.work-r h3')
   phrase('line','.work-l p')
   phrase('right','.work-r p')
   phrase('label','.work-r .pager,.work-r .dots')
   phrase('button','.work-l .pill')
   phrase('footnote','#service-detail>.notice')
 }
 phrase('edge','.chapter .eyebrow,#contacts>.side-label')
 phrase('heading','.chapter .lead-column h2')
 phrase('button','.chapter .lead-column :is(.under,.pill),.extension>summary')
 phrase('number','.phases .num')
 phrase('tally','.phases h3,.bill h3')
 phrase('line','.phases p,.bill>p:not(.notice),.question p')
 phrase('footnote','.phases .example,.chapter .notice')
 phrase('amount','.bill dt',.015)
 phrase('digit','.bill dd',.038)
 phrase('question','.question>summary')
 phrase('button','.question .under')
 phrase('right','#contacts .pitch,.contact-facts p,#help p')
 phrase('label','#help summary')
 phrase('button','#contacts .action-line>*')
 phrase('footnote','#contacts .notice')
 phrase('button','#colophon .pill,#colophon .socials')
 phrase('link','#colophon nav a')
 phrase('seal','#colophon .brand img:first-child')
 phrase('signature','#colophon .brand img+img')
 phrase('footnote','#colophon p')

 const decimals=(v:number)=>String(Math.round(v*1000)/1000)
 const put=(n:HTMLElement,k:string,v:number)=>write(n,k,decimals(v))
 function sample():void{
   const h=Math.min(innerHeight,window.visualViewport?.height||innerHeight)
   const left=Math.max(0,document.documentElement.scrollHeight-h-scrollY)
   const focus=document.activeElement
   const base=steps.getBoundingClientRect()
   const bill=ledger.getBoundingClientRect()
   const gap=bill.top-base.bottom
   const control=steps.querySelector('a')!.getBoundingClientRect()
   const measure=base.bottom-control.bottom+shifted-44
   const depth=Math.min(base.height*.28,measure,h*.165)
   const released=!held||el('sequence').getBoundingClientRect().bottom<h+.5
   const interaction=focus&&focus!==steps&&steps.contains(focus)&&focus.matches(':focus-visible')
   const fits=precise&&released&&depth>48&&gap>0&&Math.max(base.height,bill.height)<h*.78&&
       (window.visualViewport?.scale??1)<=1.01&&!interaction&&
       !steps.querySelector('details[open]')&&!ledger.querySelector('details[open]')
   // Both sections retain their original flow boxes and anchor coordinates.
   // Compensate native scroll only after the outgoing text has been readable.
   // Stop at the last safe margin below its final control. The advancing opaque
   // ledger plane then carries the covered edge away; no wheel interception.
   const advance=fits?clamp(h*.064-base.top,0,gap+depth):0
   const pressure=range(advance,gap*.18,gap)
   const visualShift=advance-shifted
   const points=junctions.map(e=>e.getBoundingClientRect())
   const seam=points.map((r,i)=>{
     const offset=i===0?r.bottom:r.top
     return range(h-offset,h*.04,Math.min(h*.49,Math.max(h*.13,h-offset+left)))
   })
   const hand=range(h-points[1].top,h*.09,h*.46)
   const pageY=scrollY/Math.max(1,document.documentElement.scrollHeight-h)
   const all:Sample[]=parts.map(({node,sheet,adjust,role,model,disclosure})=>{
     const r=node.getBoundingClientRect()
     // The gallery also approaches on a short independent vertical arc.
     // Read its untransformed line box, not the previous frame of the arc.
     const lift=model?parseFloat(model.style.translate.split(' ')[1])||0:0
     const y=r.top+(sheet?visualShift:0)-lift
     if(sheet&&!released)return {incoming:0,outgoing:0}
     const height=node.offsetHeight
     // Near the document end a phrase gets its hold before physical scroll
     // runs out. Near the upper edge an already visible phrase starts legible.
     const arrival=h*(.98-adjust)
     const landing=Math.max(Math.min(h*(.68-adjust),h*.84-height*.64),y-left+Math.min(40,h*.04))
     const incoming=landing<arrival-9?range(y,landing,arrival):0
     const outgoing=range(-y,-h*.073,Math.max(26,.68*height))
     if(!r.height||!r.width||focus&&(node===focus||node.contains(focus))||
        disclosure?.open&&(disclosure.contains(focus)||role==='question')){
       return {incoming:0,outgoing:0}
     }
     return {incoming,outgoing}
   })
   // No layout reads below this line.
   const capped=advance>0&&advance<gap+depth
   const status=!fits?'line':capped?'standing':advance?'release':'approach'
   if(steps.dataset.pass!==status)steps.dataset.pass=status
   if(shifted!==advance)write(steps,'--settle',advance.toFixed(2)+'px')
   shifted=advance
   put(ledger,'--pressure',pressure)
   put(rules,'--passage',pageY)
   put(hero,'--exit',range(scrollY,0,h*.53))
   put(sightLine,'--relay',hand)
   points.forEach((_,i)=>put(junctions[i],'--seam',seam[i]))
   for(let i=0;i<parts.length;i++){
     const item=parts[i],v=all[i]
     const sign=v.incoming-v.outgoing*.72
     const next=decimals(sign)
     if(item.last===next)continue
     item.last=next
     write(item.node,'--arrive',next)
     put(item.node,'--mist',Math.abs(sign))
   }
 }
 function clean(){
   for(const {node} of parts){
     delete node.dataset.phrase
     for(const key of ['--arrive','--mist'])node.style.removeProperty(key)
   }
   for(const node of junctions)node.style.removeProperty('--seam')
   for(const [node,key]of [[rules,'--passage'],[steps,'--settle'],[hero,'--exit'],[ledger,'--pressure'],[sightLine,'--relay']] as const)node.style.removeProperty(key)
   delete steps.dataset.pass
 }
 return {sample,clean}
}
