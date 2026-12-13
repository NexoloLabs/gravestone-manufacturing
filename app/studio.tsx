"use client"

import {createContext, useContext, useEffect, useRef, useState, type MouseEvent, type ReactNode} from "react"
import {forms, topics, workshop as w, extraPrompts, type Form} from "./content"
import {Arrow, Art} from "./art"

type StudioState = {
  current?: Form
  selected?: string
  questions: string[]
  select: (id:string)=>void
  step: (delta:number)=>void
  open: (e:MouseEvent<HTMLAnchorElement>, chosen?:string)=>void
}

const Model = createContext<StudioState|null>(null)
function useStudio(){
  const state=useContext(Model)
  if(!state) throw new Error("Missing studio context")
  return state
}

function compose(id:string|undefined, ids:string[]){
  const form=forms.find(x=>x.id===id)
  const details=topics.filter(t=>ids.includes(t.id)).map(t=>t.question)
  return [w.requestPreface,form?.request,w.requestBody,...details].filter(Boolean).join("\n\n")
}
export function Studio({children}:{children:ReactNode}){
  const [selected, setSelected]=useState<string>()
  const [questions, setQuestions]=useState<string[]>([])
  const [drafts,setDrafts]=useState<Record<string,string>>({})
  const [notice,setNotice]=useState("")
  const [manual,setManual]=useState(false)
  const [ask,setAsk]=useState(false)
  const box=useRef<HTMLDialogElement>(null)
  const input=useRef<HTMLTextAreaElement>(null)
  const opener=useRef<HTMLElement|null>(null)
  const pending=useRef(0)
  const current=forms.find(f=>f.id===selected)??forms.at(0)
  const key=JSON.stringify([selected,[...questions].sort()])
  const original=compose(selected,questions)
  const draft=drafts[key]??original
  const clearNotice=()=>{pending.current++;setNotice("");setManual(false);setAsk(false)}
  function open(e:MouseEvent<HTMLAnchorElement>, chosen?:string){
    e.preventDefault()
    clearNotice()
    if(chosen)setQuestions(v=>v.includes(chosen)?v:[...v,chosen])
    opener.current=e.currentTarget
    box.current?.showModal()
  }
  function change(t:string){
    clearNotice()
    setDrafts(v=>({...v,[key]:t}))
  }
  function manualCopy(){
    input.current?.focus();input.current?.select()
    setManual(true)
    setNotice("Текст выделен. Выберите «Копировать» или нажмите Ctrl+C.")
  }
  async function copy(){
    if(!draft.trim()){setNotice("Добавьте текст запроса.");input.current?.focus();return}
    const run=++pending.current
    try{
      await navigator.clipboard.writeText(draft.trim())
      if(run===pending.current){setNotice("Запрос скопирован. Ничего не отправлено.");setManual(false)}
    }catch{if(run===pending.current)manualCopy()}
  }
  useEffect(()=>{
    const assets=[...document.querySelectorAll<HTMLImageElement>("img[data-art]")]
    const fail=(event:Event)=>{
      if(event.target instanceof HTMLImageElement)event.target.dataset.failed="true"
    }
    const restore=(event:Event)=>{
      if(event.target instanceof HTMLImageElement)delete event.target.dataset.failed
    }
    for(const im of assets){
      if(im.complete&&!im.naturalWidth)im.dataset.failed="true"
      im.addEventListener("error",fail);im.addEventListener("load",restore)
    }
    return ()=>assets.forEach(im=>{im.removeEventListener("error",fail);im.removeEventListener("load",restore)})
  },[selected])
  function step(delta:number){
    if(!forms.length)return
    clearNotice()
    setSelected(id=>{
      const i=Math.max(0,forms.findIndex(f=>f.id===id))
      return forms[(i+delta+forms.length)%forms.length].id
    })
  }
  const state={current,selected,questions,step,select:(id:string)=>{setSelected(id);clearNotice()},open}
  return <Model.Provider value={state}>
    {children}
    <dialog className="editor" ref={box} aria-labelledby="dialog-title" onClose={()=>{clearNotice();opener.current?.focus({preventScroll:true})}} onClick={e=>{if(e.target===box.current)box.current?.close()}}>
      <div className="sheet">
        <button aria-label="Закрыть" className="close" onClick={()=>box.current?.close()}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M5 5l14 14m0-14L5 19"/></svg></button>
        <span className="micro">Черновик</span>
        <h2 id="dialog-title">{w.requestTitle}</h2>
        <p>{w.noContact}</p>
        {(selected||questions.length>0)&&<div className="included" aria-label="Что входит в запрос">
          {selected&&current&&<button type="button" className="remove" aria-label={"Убрать: "+current.name} onClick={()=>{setSelected(undefined);clearNotice()}}>{current.name}<span aria-hidden="true">×</span></button>}
          {topics.filter(t=>questions.includes(t.id)).map(t=><button type="button" className="remove" key={t.id} aria-label={"Убрать: "+t.name} onClick={()=>{setQuestions(v=>v.filter(id=>id!==t.id));clearNotice()}}>{t.name}<span aria-hidden="true">×</span></button>)}
          {draft!==original&&<small>При смене выбора откроется другой черновик. Этот сохранится до перезагрузки страницы.</small>}
        </div>}
        <div className="field-actions">
          <label htmlFor="draft">Текст можно изменить</label>
          {draft!==original&&<button className="under" onClick={()=>setAsk(true)}>Вернуть исходный</button>}
        </div>
        {ask&&<div className="reset"><span>Отменить правки текста?</span><button className="under" onClick={()=>change(original)}>Вернуть</button><button className="under" onClick={()=>setAsk(false)}>Отмена</button></div>}
        <textarea id="draft" ref={input} value={draft} aria-invalid={!draft.trim()} onChange={e=>change(e.target.value)}/>
        <div className="editor-actions">
          <button type="button" className="pill solid" onClick={manual?manualCopy:copy}>{manual?"Выделить текст":"Скопировать"}<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><rect x="7" y="7" width="13" height="14" rx="1"/><path d="M16 5V3H4v14h1"/></svg></button>
          <button type="button" className="under" onClick={()=>box.current?.close()}>К выбору</button>
        </div>
        <p role="status" className="notice">{notice}</p>
      </div>
    </dialog>
  </Model.Provider>
}
export function RequestLink({children,cls,topic}:{children:ReactNode;cls:string;topic?:string}){
  const {open}=useStudio()
  return <a className={cls} href="#manual" aria-haspopup="dialog" onClick={e=>open(e,topic)}>{children}</a>
}
export function Navigation(){
  const ref=useRef<HTMLDetailsElement>(null)
  function close(){if(ref.current)ref.current.open=false}
  return <details ref={ref} className="drawer" onKeyDown={e=>{if(e.key==="Escape"){close();ref.current?.querySelector("summary")?.focus()}}} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))close()}}>
    <summary aria-label="Меню"><svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">{Array.from({length:9},(_,i)=><circle cx={3+(i%3)*7} cy={3+Math.floor(i/3)*7} r="1.65" key={i}/>)}</svg></summary>
    <nav aria-label="Меню сайта">{w.nav.map(n=><a href={n.href} key={n.href} onClick={close}>{n.label}<Arrow/></a>)}</nav>
  </details>
}
function Pager({step,name}:{step:(delta:number)=>void;name:string}){
  return <div className="pager">
    <button className="round" type="button" aria-label="Предыдущая форма" onClick={()=>step(-1)}><Arrow left/></button>
    <span>{name}</span>
    <button className="round" type="button" aria-label="Следующая форма" onClick={()=>step(1)}><Arrow/></button>
  </div>
}
function useSeries(){
  const {current,select,step}=useStudio()
  const count=forms.length
  const i=Math.max(0,forms.findIndex(v=>v.id===current?.id))
  const start=Math.min(Math.max(0,count-3),Math.floor(i/3)*3)
  const visible=forms.slice(start,start+3)
  return {current,select,count,visible,step,i}
}
export function Miniatures(){
  const {current,select,count,visible,step,i}=useSeries()
  if(!count)return <div className="mini"><a href="#estimate" className="inline">Что входит в смету<Arrow/></a></div>
  return <aside className="mini" aria-label="Быстрый выбор формы">
    {count>=3?<Pager step={step} name={count>3?(i+1)+" из "+count:"Форма"}/>:<p className="micro">Форма</p>}
    <div className="models" data-count={visible.length}>{visible.map(f=>
      <button key={f.id} aria-label={f.name} type="button" aria-pressed={f.id===current?.id} onClick={()=>select(f.id)}>
        <span className="mini-image"><Art name={f.image} small priority/></span><span>{f.short}</span>
      </button>
    )}</div>
    <div className="note-line"><small>{w.illustration}</small><a className="pill" href="#forms">{w.formLink}</a></div>
  </aside>
}
export function Archive(){
  const {current,select,count,visible,step,i}=useSeries()
  if(!current)return <p className="empty">{extraPrompts.missingForms}</p>
  return <>
    <div className="archive" data-count={visible.length}>
      <svg className="orbit" preserveAspectRatio="none" viewBox="0 0 1000 135" fill="none" aria-hidden="true">
        <path pathLength="1" d={visible.length===3?"M-5 5Q83 61 208 87 M358 109Q405 115 423 116 M577 116Q610 115 636 111 M796 86Q911 64 1005 5":visible.length===2?"M-5 5Q105 70 313 103 M469 118 Q500 120 531 118 M687 103Q895 70 1005 5":"M-5 5Q167 100 407 118 M593 118Q830 96 1005 5"}/>
      </svg>
      {count>=3&&<button className="round previous" aria-label="Назад по формам" onClick={()=>step(-1)}><Arrow left/></button>}
      <div className="pieces" data-count={visible.length}>{visible.map(f=><button type="button" key={f.id} className="piece" aria-pressed={f.id===current.id} onClick={()=>select(f.id)}>
        <span className="piece-art"><Art name={f.image}/></span><strong>{f.name}</strong><small>{f.type}</small>
      </button>)}</div>
      {count>=3&&<button className="round next" aria-label="Вперёд по формам" onClick={()=>step(1)}><Arrow/></button>}
    </div>
    <div className="choice" aria-live="polite">
      <small>{w.illustration}{count>3?" · "+(i+1)+" из "+count:""}</small>
      <h3>{current.question}</h3>
      <p>{current.description}</p>
    </div>
  </>
}
export function Survey({study}:{study:ReactNode}){
  const {questions}=useStudio()
  const [active,setActive]=useState(topics.at(0)?.id)
  const chosen=topics.find(t=>t.id===active)??topics.at(0)
  const position=topics.findIndex(t=>t.id===chosen?.id)
  if(!chosen)return <div className="empty"><p>{extraPrompts.missingTopics}</p><RequestLink cls="inline">{w.link}<Arrow/></RequestLink></div>
  return <>
    {topics.length>1&&<div className="tabs" role="group" aria-label="Состав сметы">
      {topics.map(t=><button type="button" key={t.id} aria-pressed={t.id===chosen.id} onClick={()=>setActive(t.id)}>{t.name}</button>)}
    </div>}
    <div className="study">
      {study}
      <div className="study-left" aria-live="polite"><small>Что выбрать</small><h3>{chosen.title}</h3><p>{chosen.guidance}</p></div>
      <div className="study-right">
        <div className="steps"><small>Что уточнить</small><span aria-hidden="true">{topics.length>7?(position+1)+" / "+topics.length:topics.map(t=><i key={t.id} className={t.id===chosen.id?"active":""}/>)}</span></div>
        <p aria-live="polite">{chosen.question}</p>
        <RequestLink cls="inline add" topic={chosen.id}>{questions.includes(chosen.id)?"Открыть запрос":"Включить в запрос"}<Arrow/></RequestLink>
      </div>
    </div>
  </>
}
