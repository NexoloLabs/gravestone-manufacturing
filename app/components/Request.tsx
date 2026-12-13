'use client'
import {createContext, useContext, useEffect, useRef, useState, type ReactNode} from 'react'
import {channels, content, identity, labels, navigation, subjects, type ChannelId} from '../data/content'
import {changeSubject, initial, message, service, setModel, summarizeLayout, summarizeSurvey, type Draft} from '../data/request'
import {visit} from '../motion/navigation'
import {Icon, Note, Example} from './Shared'

type Screen='menu'|'draft'|'copy'
type State={
  draft:Draft
  open:(patch?:Partial<Draft>)=>void
  set:(value:Draft)=>void
  pickChannel:(id:ChannelId)=>void
  menu:()=>void
  index:number
  pick:(n:number)=>void
  start:number
  shift:(n:number)=>void
  revision:number
}
const Request=createContext<State|null>(null)
export function useOrder(){
 const ctx=useContext(Request)
 if(!ctx)throw Error('Missing request provider')
 return ctx
}

export function RequestProvider({children}:{children:ReactNode}){
 const [draft,setDraft]=useState(initial)
 const [screen,setScreen]=useState<Screen|null>(null)
 const [channel,setChannel]=useState<ChannelId>('telegram')
 const [index,pick]=useState(0)
 const [start,shift]=useState(0)
 const [revision,setRevision]=useState(0)
 const [edited,edit]=useState<string|null>(null)
 const [copy,setCopy]=useState<'ready'|'ok'|'error'>('ready')
 const [clear,confirm]=useState(false)
 const dialog=useRef<HTMLDialogElement>(null)
 const area=useRef<HTMLTextAreaElement>(null)
 const title=useRef<HTMLHeadingElement>(null)
 const show=(mode:Screen|null)=>{setScreen(mode);setCopy('ready');confirm(false)}
 const set=(next:Draft)=>{
   const prevText=message(draft),nextText=message(next)
   if(edited!==null && prevText!==nextText){
     const old=prevText.split('\n'), fresh=nextText.split('\n')
     const keep=edited.split('\n').filter(line=>!old.includes(line)||fresh.includes(line))
     edit([...keep,...fresh.filter(line=>!old.includes(line)&&!keep.includes(line))].join('\n'))
   }
   setDraft(next)
 }
 const open=(patch:Partial<Draft>={})=>{set({...draft,...patch});show('draft')}
 const pickChannel=(id:ChannelId)=>{setChannel(id);show('copy')}
 const close=()=>show(null)
 const text=edited??message(draft)
 const stageTitle=screen==='draft'?'О чём спросить мастерскую?':screen==='copy'?'Выберите способ связи':'Разделы'
 const reset=()=>{setDraft(initial());edit(null);confirm(false);pick(0);shift(0);setRevision(n=>n+1);setChannel('telegram');title.current?.focus()}
 useEffect(()=>{
   const d=dialog.current
   if(d)d.dataset.interactive="true"
   if(!d)return
   if(screen){
    if(!d.open)d.showModal()
    d.scrollTop=0;title.current?.focus({preventScroll:true})
   }else if(d.open)d.close()
 },[screen])
 async function copyText(){
   if(!text.trim())return
   try{await navigator.clipboard.writeText(text);setCopy('ok')}
   catch{area.current?.focus();area.current?.select();setCopy('error')}
 }
 return <Request.Provider value={{draft,set,open,menu:()=>show('menu'),pickChannel,index,pick,start,shift,revision}}>
  {children}
  <dialog ref={dialog} id="request-panel" aria-labelledby="modal-heading" data-step={screen??'closed'} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===dialog.current)close()}}>
   <div className="dialog-sheet">
     <header><span className="eyebrow">{identity.name}</span><button className="iconbtn" aria-label="Закрыть" onClick={close}><Icon name="close"/></button></header>
     <h2 tabIndex={-1} ref={title} id="modal-heading">{stageTitle}</h2>
     {screen==='menu'&&<nav id="menu-list" aria-label="Все разделы">
      {navigation.map(link=><a href={'#'+link.id} key={link.id} onClick={e=>{e.preventDefault();dialog.current?.close();close();visit(link.id)}}>{link.label}<Icon name="arrow"/></a>)}
      <button className="pill light" onClick={()=>open()}>{labels.request}</button>
     </nav>}
     {screen==='draft'&&<section id="draft" className="form-flow">
      <fieldset><legend>Тема</legend><div className="choices" role="group">
      {Object.entries(subjects).map(([v,label])=><button key={v} aria-pressed={draft.subject===v} onClick={()=>set(changeSubject(draft,v as Draft['subject']))}>{label}</button>)}
      </div></fieldset>
      {draft.subject!=='existing'&&<label>Вариант памятника
        <select value={draft.model} onChange={e=>set(setModel(draft,e.target.value))}>
        <option value="">Не выбран</option>
        {content.models.map(m=><option key={m.id} value={m.id}>{m.label}{m.origin==='illustrative'?' · пример':''}</option>)}
        </select>
      </label>}
      <fieldset><legend>Можно выбрать несколько работ</legend>
       <div className="options">{content.services.filter(s=>draft.subject!=='existing'||!['carving','sets'].includes(s.id)).map(s=><label key={s.id}>
         <input type="checkbox" checked={draft.services.includes(s.id)} onChange={e=>set(service(draft,s.id,e.target.checked))}/>
         <span>{s.label}</span><Example yes={s.origin==='illustrative'}/></label>)}</div>
      </fieldset>
      {[
        {title:draft.facsimile?summarizeLayout(draft.facsimile):'',remove:()=>set({...draft,facsimile:null})},
        {title:summarizeSurvey(draft.choices),remove:()=>set({...draft,choices:{}})},
        {title:draft.price?labels.pricingText:'',remove:()=>set({...draft,price:false})},
        {title:content.questions.find(x=>x.id===draft.question)?.label,remove:()=>set({...draft,question:''})}
       ].map(q=>q.title?<div className="included" key={q.title}><span>{q.title}</span><button className="iconbtn" onClick={q.remove} aria-label={'Убрать: '+q.title}><Icon name="close" size={16}/></button></div>:null)}
      <label>Свой вопрос <small>необязательно</small><textarea maxLength={1500} rows={3} value={draft.note} onChange={e=>set({...draft,note:e.target.value})} placeholder="Что важно уточнить?"/></label>
      <Note>Не указывайте личные данные. {labels.disclosure} {labels.draftNotice}</Note>
      <div className="action-line"><button className="pill light" onClick={()=>show('copy')}>Проверить текст</button>
       {!clear&&<button className="textbtn" onClick={()=>confirm(true)}>Очистить</button>}</div>
      {clear&&<div className="reset" id="confirm-clear"><p role="status">Удалить текст и сделанный выбор?</p>
       <button className="pill" onClick={reset}>Да, очистить</button><button className="textbtn" onClick={()=>confirm(false)}>Отмена</button></div>}
     </section>}
     {screen==='copy'&&<section id="communication" className="form-flow">
      <div className="choices channels" role="group" aria-label="Способ связи">
       {channels.map(c=><button key={c.id} aria-pressed={channel===c.id} onClick={()=>{setChannel(c.id);setCopy('ready')}}><Icon name={c.id} />{c.label}<small>{labels.demo}</small></button>)}
      </div>
      <label>Черновик для {channels.find(c=>c.id===channel)?.label}
       <textarea ref={area} rows={8} value={text} onChange={e=>{edit(e.target.value);setCopy('ready')}} aria-invalid={!text.trim()} aria-describedby="copy-message" />
      </label>
      <Note>Демонстрация. Чат не открывается. Можно скопировать и самостоятельно передать текст. Ничего не отправлено.</Note>
      <div className="action-line"><button disabled={!text.trim()} className="pill light" onClick={copyText}><Icon name={copy==='ok'?'tick':'copy'}/>Скопировать</button>
       <button className="textbtn" onClick={()=>show('draft')}>Назад</button></div>
      <p className="feedback" aria-live="polite" id="copy-message">{!text.trim()?'Введите текст для копирования.':copy==='ok'?'Текст скопирован. Ничего не отправлено.':copy==='error'?'Текст выделен. Выберите «Копировать» на устройстве. Ничего не отправлено.':''}</p>
     </section>}
   </div>
  </dialog>
 </Request.Provider>
}

export function MenuButton(){
 const {menu}=useOrder()
 return <button aria-label="Меню" className="iconbtn" aria-haspopup="dialog" onClick={menu}><Icon name="menu" size={22}/></button>
}
export function RequestButton({type='open',className='pill',id}:{type?:'open'|'price';className?:string;id?:string}){
 const {open}=useOrder()
 return <button id={id} className={className} aria-haspopup="dialog" onClick={()=>open(type==='price'?{price:true}:{})}>{type==='price'?labels.pricing:labels.request}</button>
}
export function QuestionButton({id}:{id:string}){
 const {open}=useOrder()
 return <button className="under" aria-haspopup="dialog" onClick={()=>open({question:id})}>{labels.ask}<Icon name="arrow"/></button>
}
export function Channels({full=false}:{full?:boolean}){
 const {pickChannel}=useOrder()
 return <div className={'socials'+(full?' names':'')} aria-label="Демонстрационные каналы связи">
  {channels.map(c=><button key={c.id} aria-label={c.label+' · Демо'} title={c.label+' · Демо'} onClick={()=>pickChannel(c.id)} aria-haspopup="dialog">
  <Icon name={c.id} size={18}/>{full&&<span>{c.label}</span>}</button>)}<small>{labels.demo}</small>
 </div>
}

