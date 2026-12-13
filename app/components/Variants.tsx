'use client'
import {visit} from '../motion/navigation'
import {useState} from 'react'
import {content,illustrative,labels,limits} from '../data/content'
import {setModel,summarizeLayout,type Inscription as Plan} from '../data/request'
import {useOrder} from './Request'
import {Counter,Example,Icon,Note} from './Shared'
import {Layer} from './Layer'

const models=content.models, total=models.length, capacity=limits.models
const preview=illustrative(models)
const compact=(index:number)=>'№ '+String(index+1).padStart(2,'0')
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
        <Layer id={(mini?'mini-':'model-')+m.id} shape={m.form} sizes={mini?'(max-width:760px) 55px, 6vw':'(max-width:760px) 26vw, 14vw'} eager={mini} alt={m.description}/>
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

function Scheme({state}:{state:Plan}){
 const {slot,reserve}=state
 const frames=slot==='one'?[[69,106,144]]:slot==='row'?[[30,106,104],[148,106,104]]:[[69,75,144],[69,162,144]]
 return <svg viewBox="0 0 282 292" aria-hidden="true" className="scheme" data-layer="inscription-lines">
   <g fill="none" stroke="currentColor" strokeWidth="1.1">
   <path pathLength="1" d="M18 248V92Q18 60 68 45Q121 31 141 9Q161 31 214 45Q264 60 264 92V248ZM7 248H275V270H7ZM0 274H282"/>
   <path pathLength="1" d="M23 241V92Q23 64 69 50Q115 40 141 18" opacity=".55"/>
   </g>
   {frames.map(([x,y,w],i)=>{
    const blank=i===1&&reserve
    return <g data-field={i===0?'first':'second'} data-reserve={blank} transform={'translate('+(x+w/2)+' '+y+')'} key={i}>
     <rect x={-w/2} width={w} height="70" rx="1" fill="none" stroke="currentColor" strokeDasharray={blank?'4 5':undefined} opacity={blank?1:0.5}/>
     <text x="0" y={blank?41:30} textAnchor="middle" fill="currentColor">{blank?'Резерв':'Имя'}</text>
     {!blank&&<text x="0" y={54} textAnchor="middle" fill="currentColor">Даты</text>}
    </g>
   })}
  </svg>
}
function Lettering(){
 const {draft,open}=useOrder()
 const [state,change]=useState<Plan>(draft.facsimile??{slot:'one',reserve:false})
 const pair=state.slot!=='one'
 const example='Как оставить место для второй надписи?'
 return <section tabIndex={-1} id="inscription" aria-labelledby="inscription-title" className="inscription inset">
   <span aria-hidden="true" className="side-label">Надпись</span>
   <div className="drawing"><Scheme state={state}/></div>
   <div className="configure">
   <h2 id="inscription-title">{example}</h2>
   <div className="choices" role="group" aria-label="Число полей">
    <button aria-pressed={!pair} onClick={()=>change({slot:'one',reserve:false})}>Одно поле</button>
    <button aria-pressed={pair} onClick={()=>{if(!pair)change({slot:'row',reserve:false})}}>Два поля</button>
   </div>
   {pair&&<>
    <div className="choices" role="group" aria-label="Расположение двух надписей">
     <button aria-pressed={state.slot==='row'} onClick={()=>change({...state,slot:'row'})}>Рядом</button>
     <button aria-pressed={state.slot==='stack'} onClick={()=>change({...state,slot:'stack'})}>Друг под другом</button>
    </div>
    <label className="reserve"><input type="checkbox" checked={state.reserve} onChange={e=>change({...state,reserve:e.target.checked})}/>Оставить второе поле свободным</label>
   </>}
   <p role="status">{summarizeLayout(state)}</p>
   <button className="pill" aria-haspopup="dialog" onClick={()=>open({facsimile:state,subject:'new'})}>{labels.include}<Icon name="arrow"/></button>
   <Note>Схема для обсуждения. Подойдёт ли расположение, уточните у мастера. {labels.disclosure}</Note>
   </div>
 </section>
}
export function Inscription(){const {revision}=useOrder();return <Lettering key={revision}/>}

