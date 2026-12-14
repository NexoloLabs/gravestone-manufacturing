'use client'
import {visit} from '../motion/navigation'
import {content,illustrative,labels,limits} from '../data/content'
import {setModel} from '../data/request'
import {useOrder} from './Request'
import {Counter,Example,Icon,Note} from './Shared'
import {Layer} from './Layer'

const models=content.models, total=models.length, capacity=limits.models
const preview=illustrative(models)
const compact=(index:number)=>'№ '+String(index+1).padStart(2,'0')
// The full-width double stone fills more of its mount than an upright slab.
const viewSizes=(mini:boolean,form:string)=>mini?'(max-width:760px) 55px, 6vw'
 :form==='double'?'(max-width:760px) 26vw, (max-width:1920px) 16vw, 307px':'(max-width:760px) 26vw, 14vw'
function sampleLabel(mini:boolean,i:number){return mini&&models[i].label.length>10?compact(i):models[i].label}
function Models({mini=false}:{mini?:boolean}){
 const {index,pick,start,shift}=useOrder()
 const chosen=models[index]
 const back=start===0,last=start+capacity>=total
 const overflow=total>capacity
 function jump(next:number){
   const offset=Math.min(total-capacity,Math.max(0,next))
   shift(offset);pick(Math.min(offset+capacity-1,Math.max(offset,index)))
 }
 function choose(i:number) {
   pick(i)
   if(mini)visit('variants')
 }
 return <div className={mini?'modelset mini':'modelset wide'} data-surface={mini?'miniatures':'gallery'}>
    <div className="model-head">
     {mini&&<h2>Варианты</h2>}
     {overflow&&<div className="pager">
      <button className="ring" aria-label="Предыдущий вариант" onClick={()=>jump(start-1)} disabled={back}><Icon name="left"/></button>
      <Counter n={index+1} total={total}/>
      <button className="ring" aria-label="Следующий вариант" onClick={()=>jump(start+1)} disabled={last}><Icon name="right"/></button>
     </div>}
    </div>
    <div className="samples">
     {!mini&&<svg data-layer="arc" aria-hidden="true" viewBox="0 0 1000 130" preserveAspectRatio="none">
      <path d="M-10 5Q102 80 232 95 M323 108Q365 115 429 118 M571 118Q602 116 627 112 M804 90Q916 64 1010 6" fill="none" stroke="currentColor" strokeWidth="2"/>
     </svg>}
     {models.slice(start,start+capacity).map((m,k)=>
       <button aria-pressed={index===start+k} key={m.id} data-model={m.id} onClick={()=>choose(start+k)} aria-label={mini?sampleLabel(true,start+k)+(m.origin==='illustrative'?' Пример':'')+' · К сравнению: '+m.label:undefined}>
        <span className="mini-mount" data-form={m.form}>
        <Layer id={(mini?'mini-':'model-')+m.id} shape={m.form} sizes={viewSizes(mini,m.form)} eager={mini} alt={m.description}/>
        <Layer id={(mini?"mini-base-":"model-base-")+m.id} shape={m.form==="complex"?"bed":"baseplate"} sizes={mini?"(max-width:760px) 57px, 6vw":"(max-width:760px) 26vw, 14vw"} eager={mini}/>
        </span>
        <span className="caption">{sampleLabel(mini,start+k)}</span>
        {(!mini||models.some(r=>r.origin==='verified'))&&<Example yes={m.origin==='illustrative'}/>}
       </button>)}
    </div>
    {!mini&&<div className="model-explain" id="model-explain">
     <div aria-live="polite" aria-atomic="true" className="explanation">
      <span className="sr">{chosen.label}. </span>
      <div><h3>Что на эскизе</h3><p>{chosen.summary}</p></div>
      <div><h3>Что уточнить</h3><p>{chosen.clarify}</p></div>
     </div>
     <Transfer id={chosen.id}/>
    </div>}
   </div>
}
function Transfer({id}:{id:string}){
 const {open,draft}=useOrder()
 return <button className="pill" aria-haspopup="dialog" onClick={()=>open(setModel(draft,id))}>{labels.include}<Icon name="arrow"/></button>
}
export function Miniatures(){return <Models mini/>}
export function Variants(){
 return <section id="variants" tabIndex={-1} aria-labelledby="gallery-title" className="variants">
   <h2 className="side-label" id="gallery-title">Варианты памятников</h2>
   <Models/>
   <Note show={preview}>{labels.gallery} {labels.disclosure}</Note>
 </section>
}
