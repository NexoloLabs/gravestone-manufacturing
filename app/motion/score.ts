import {el,find,range,write} from './geometry'

/**
 * Follow the architecture of the page, not individual glyphs. Reading stays
 * registered to its column. The desktop handoff itself is done by the
 * real estimate sheet, not by translating parts of the preceding chapter.
 */
export function score(){
 const sequence=el('sequence'),held=!!sequence.dataset.stage
 const hero=el('hero'),ledger=el('cost'),steps=el('workshop')
 const end=el('colophon'),faq=el('faq'),services=el('services')
 const rules=el('top').querySelector<HTMLElement>('.grid-lines')!
 const firstBill=ledger.querySelector<HTMLElement>('.bill .total')!
 const rows=find<HTMLElement>('.question',faq)
 const put=(n:HTMLElement,k:string,v:number)=>write(n,k,String(Math.round(v*1000)/1000))
 function sample():void{
   const h=Math.min(innerHeight,window.visualViewport?.height||innerHeight)
   const left=Math.max(0,document.documentElement.scrollHeight-h-scrollY)
   const bill=ledger.getBoundingClientRect()
   const line=(r:DOMRect,length:number)=>{
     const room=Math.max(1,Math.min(length,h-r.top+left-h*.045))
     return range(h-r.top-h*.045,0,room)
   }
   const total=line(firstBill.getBoundingClientRect(),h*.195)
   const border=line(end.getBoundingClientRect(),h*.24)
   const folds=rows.map(node=>line(node.getBoundingClientRect(),h*.16))
   const pageY=scrollY/Math.max(1,document.documentElement.scrollHeight-h)
   const head=el('headline').getBoundingClientRect()
   const exit=range(-head.bottom,0,Math.max(60,head.height))
   if(!el('process').dataset.cascade)put(ledger,'--seam',range(h-bill.top,h*.02,h*.31))
   put(firstBill,'--sum',total)
   put(rules,'--passage',pageY)
   put(hero,'--exit',exit)
   if(!held){
     const y=h-steps.getBoundingClientRect().top
     put(services,'--relay',range(y,h*.09,Math.max(h*.10,Math.min(h*.46,y+left))))
   }
   put(end,'--seam',border)
   rows.forEach((row,i)=>put(row,'--fold',folds[i]))
 }
 function clean(){
   for(const node of rows)node.style.removeProperty('--fold')
   for(const [node,key]of [[rules,'--passage'],[hero,'--exit'],[ledger,'--seam'],
     [services,'--relay'],[end,'--seam'],[firstBill,'--sum']] as const)node.style.removeProperty(key)
 }
 return {sample,clean}
}
