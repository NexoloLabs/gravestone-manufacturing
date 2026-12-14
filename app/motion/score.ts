import {clamp,el,find,fine,range,write} from './geometry'

/**
 * Follow the architecture of the page, not individual glyphs. Reading stays
 * registered to its column. Only rules, relief and the completed page of
 * workshop steps participate in the handoff to the estimate.
 */
export function score(){
 const sequence=el('sequence'),held=!!sequence.dataset.stage
 const precise=fine(),hero=el('hero'),ledger=el('cost'),steps=el('workshop')
 const end=el('colophon'),faq=el('faq'),services=el('services')
 const rules=el('top').querySelector<HTMLElement>('.grid-lines')!
 const cta=steps.querySelector('a')!
 const last=steps.querySelector<HTMLElement>('.phases>li:last-of-type')
 const firstBill=ledger.querySelector<HTMLElement>('.bill .total')!
 const rows=find<HTMLElement>('.question',faq)
 let shifted=0
 const put=(n:HTMLElement,k:string,v:number)=>write(n,k,String(Math.round(v*1000)/1000))
 function sample():void{
   const h=Math.min(innerHeight,window.visualViewport?.height||innerHeight)
   const left=Math.max(0,document.documentElement.scrollHeight-h-scrollY)
   const focus=document.activeElement
   const base=steps.getBoundingClientRect()
   const bill=ledger.getBoundingClientRect()
   const gap=bill.top-base.bottom
   const lastLine=last?.getBoundingClientRect()
   const control=cta.getBoundingClientRect()
   // Top of the last row, plus a little of the preceding one where it
   // fits. Reserve the actual hit target and the luminous lip of the sheet.
   const safe=base.bottom-control.bottom+shifted-43
   const cover=lastLine?base.bottom-lastLine.top+shifted+lastLine.height*.55:0
   const depth=Math.min(base.height*.49,cover,safe,h*.245)
   const released=!held||sequence.getBoundingClientRect().bottom<h+.5
   const keyboard=focus&&focus!==steps&&steps.contains(focus)&&focus.matches(':focus-visible')
   const fits=precise&&released&&depth>49&&gap>0&&Math.max(base.height,bill.height)<h*.80&&
       (window.visualViewport?.scale??1)<=1.01&&!keyboard&&
       !steps.querySelector('details[open]')&&!ledger.querySelector('details[open]')
   const rest=Math.min(h*.136,Math.max(30,(h-base.height)*.32))
   const advance=fits?clamp(rest-base.top,0,gap+depth):0
   const pressure=range(advance,gap*.39,gap)
   const line=(r:DOMRect,length:number)=>{
     const room=Math.max(1,Math.min(length,h-r.top+left-h*.045))
     return range(h-r.top-h*.045,0,room)
   }
   const total=line(firstBill.getBoundingClientRect(),h*.195)
   const border=line(end.getBoundingClientRect(),h*.24)
   const folds=rows.map(node=>line(node.getBoundingClientRect(),h*.16))
   const hand=range(h-base.top,h*.09,Math.max(h*.10,Math.min(h*.46,h-base.top+left)))
   const pageY=scrollY/Math.max(1,document.documentElement.scrollHeight-h)
   const head=el('headline').getBoundingClientRect()
   const exit=range(-head.bottom,0,Math.max(60,head.height))
   // End the read phase before writing even on long, expanded collections.
   const status=!fits?'line':advance>0&&advance<gap+depth?'standing':advance?'release':'approach'
   if(steps.dataset.pass!==status)steps.dataset.pass=status
   if(shifted!==advance)write(steps,'--settle',advance.toFixed(2)+'px')
   shifted=advance
   put(ledger,'--pressure',pressure)
   put(ledger,'--seam',range(h-bill.top,h*.02,h*.31))
   put(firstBill,'--sum',total)
   put(rules,'--passage',pageY)
   put(hero,'--exit',exit)
   if(!held)put(services,'--relay',hand)
   put(end,'--seam',border)
   rows.forEach((row,i)=>put(row,'--fold',folds[i]))
 }
 function clean(){
   for(const node of rows)node.style.removeProperty('--fold')
   for(const [node,key]of [[rules,'--passage'],[steps,'--settle'],[hero,'--exit'],[ledger,'--pressure'],
     [ledger,'--seam'],[services,'--relay'],[end,'--seam'],[firstBill,'--sum']] as const)node.style.removeProperty(key)
   delete steps.dataset.pass
 }
 return {sample,clean}
}
