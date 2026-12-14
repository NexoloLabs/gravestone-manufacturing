'use client'
import {useRef,useState,type KeyboardEvent} from 'react'
import {content,illustrative,labels,limits,identity} from '../data/content'
import {service} from '../data/request'
import {useOrder} from './Request'
import {Icon,Example,Note} from './Shared'
import {Layer} from './Layer'

const list=content.services, capacity=limits.services,total=list.length
function Work(){
 const {draft,open}=useOrder()
 const [selected,select]=useState(0)
 const tabs=useRef<HTMLDivElement>(null)
 const more=useRef<HTMLDetailsElement>(null)
 const chosen=list[selected]
 const group=list.slice(0,capacity).map((_,i)=>i)
 if(selected>=group.length)group[group.length-1]=selected
 function activate(i:number,focus=false){
   select(i)
   if(focus)requestAnimationFrame(()=>tabs.current?.querySelector<HTMLButtonElement>('[aria-selected=true]')?.focus())
 }
 function navigate(e:KeyboardEvent<HTMLButtonElement>,i:number){
   const actions:Record<string,number>={ArrowLeft:(i+total-1)%total,ArrowRight:(i+1)%total,Home:0,End:total-1}
   if(e.key in actions){e.preventDefault();activate(actions[e.key],true)}
 }
 return <section id="services" aria-labelledby="services-title" tabIndex={-1} className="services inset">
    <span className="side-label" aria-hidden="true">Услуги</span>
    <h2 id="services-title"><Layer id="lettering-chapter" shape="chapter" sizes="(max-width:760px) 90vw, 55vw" alt={identity.servicesTitle}/></h2>
    <div role="tablist" aria-label="Состав работ" className="tabs" ref={tabs}>
     {group.map(i=><button key={list[i].id} onClick={()=>activate(i)} role="tab" onKeyDown={e=>navigate(e,i)}
       id={'tab-'+list[i].id} aria-controls="service-detail" tabIndex={selected===i?0:-1} aria-selected={selected===i}>
       {list[i].label}{list.some(s=>s.origin==='verified')&&<Example yes={list[i].origin==='illustrative'}/>}</button>)}
    </div>
    {total>capacity&&<details className="all-services" ref={more}>
     <summary>Все услуги ({total})<Icon name="down"/></summary>
     <div>{list.map((s,i)=><button key={s.id} aria-pressed={i===selected} onClick={()=>{if(more.current)more.current.open=false;activate(i,true)}}>
      {s.label}<Example yes={s.origin==='illustrative'}/></button>)}</div>
    </details>}
    <div id="service-detail" role="tabpanel" aria-labelledby={'tab-'+chosen.id} tabIndex={0}>
     <div className="folio">
       <div className="relief"><Layer id="services-olive" shape="sprig" sizes="(max-width:760px) 44vw, 20vw"/></div>
       <div className="work-l">
         <h3>Что обсуждаем</h3><p>{chosen.task}</p>
         <button className="pill" aria-haspopup="dialog" onClick={()=>open(service(draft,chosen.id))}>{labels.include}<Icon name="arrow"/></button>
       </div>
       <div className="work-r">
         <div className="pager">
           <button className="ring" aria-label="Предыдущая услуга" disabled={!selected} onClick={()=>activate(selected-1)}><Icon name="left"/></button>
           <span aria-live="polite">{chosen.label}</span>
           <button className="ring" aria-label="Следующая услуга" disabled={selected===total-1} onClick={()=>activate(selected+1)}><Icon name="right"/></button>
         </div>
         <span className="dots" aria-hidden="true">{group.map(i=><i key={i} data-active={i===selected}/>)}</span>
         <h3>Что уточнить</h3><p>{chosen.question}</p>
       </div>
     </div>
     <Note show={illustrative(list)}>{chosen.origin==='illustrative'&&list.some(r=>r.origin==='verified')&&'Выбрана услуга для примера. '}{labels.disclosure}</Note>
    </div>
  </section>
}
export function Services(){const {revision}=useOrder();return <Work key={revision}/>}

