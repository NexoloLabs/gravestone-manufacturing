import {content,identity,labels,limits,navigation,rubles,illustrative,type Estimate,type Phase,type Question} from './data/content'
import {RequestProvider,Channels,MenuButton,QuestionButton,RequestButton} from './components/Request'
import {Miniatures,Variants} from './components/Variants'
import {Services} from './components/Services'
import {Layer} from './components/Layer'
import {Icon,Example,Note} from './components/Shared'
import type {ReactNode} from 'react'
import {Motion} from './motion/Motion'
import {Veil} from './components/Veil'

function Monogram({foot=false}:{foot?:boolean}){
 return <a className="brand" href="#top" aria-label={identity.name+', в начало'}>
   <Layer id={foot?'colophon-seal':'brand-seal'} shape="seal" sizes={foot?'90px':'62px'} eager={!foot}/>
   <Layer id={foot?'colophon-logotype':'brand-logotype'} shape="wordmark" sizes="160px" alt={identity.name} eager={!foot}/>
 </a>
}
function Nav({footer=false}:{footer?:boolean}){
 return <nav aria-label={footer?'Нижняя навигация':'Основная навигация'}>
   {navigation.slice(0,4).map(link=><a href={'#'+link.id} key={link.id}>{link.label}</a>)}
 </nav>
}
function Header(){
 return <header id="masthead">
   <Monogram/>
   <Nav/>
   <div><a href="#contacts">{navigation[5].label}</a><MenuButton/></div>
 </header>
}
function Pedestal(){
 return <div className="sculpture" id="sculpture" aria-hidden="true">
   <div className="dais" data-layer="ground">
    <i data-layer="cast"/><i data-layer="contact"/>
   </div>
   <Layer id="support" shape="baseplate" sizes="(max-width:760px) 44vw, 29vw" eager/>
   <div className="stele">
    <i data-layer="support-seam"/>
    <Layer id="stele" shape="hero" sizes="(max-width:760px) 33vw, (min-aspect-ratio: 16/10) 23vw, 27vw" critical/>
    <span className="raking-light" aria-hidden="true"><i/><i/></span>
    <div className="inlay">
     <i data-layer="inlay-bounce"/>
     <Layer id="inlay-contact" shape="leaf" sizes="(max-width:760px) 10vw, 7vw" eager/>
     <Layer id="bronze-inlay" shape="leaf" sizes="(max-width:760px) 10vw, 7vw" eager/>
    </div>
   </div>
 </div>
}
function Hero(){
 return <section id="hero" aria-labelledby="headline">
   <div className="stage">
     <div className="scene">
       <p className="eyebrow">{identity.type}</p>
       <h1 id="headline">
        <span className="sr">{identity.title}</span>
        <Layer id="title-left" shape="titleLeft" sizes="(max-width:760px) 42vw, 37vw" eager/>
        <Layer id="title-axis" shape="titleAxis" sizes="(max-width:760px) 9vw, 8vw" eager/>
        <Layer id="title-right" shape="titleRight" sizes="(max-width:760px) 40vw, 35vw" eager/>
       </h1>
       <Pedestal/>
       <button id="still" aria-label="Остановить свет на камне" aria-pressed="false" title="Остановить свет на камне" type="button" hidden>
        <svg aria-hidden="true" viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor">
          <circle cx="12" cy="12" r="11"/>
          <path d="M10 8v8m4-8v8" strokeWidth="1.5"/>
          <path d="M10 8l6 4-6 4Z" fill="currentColor" stroke="none"/>
        </svg>
       </button>
     </div>
     <div className="intro">
       <p className="lead">{identity.intro}</p>
       <p>{identity.description}</p>
       <a className="under" href="#variants">{labels.compare}<Icon name="arrow"/></a>
     </div>
     <div className="dispatch">
       <Miniatures/>
       <div className="action-line"><Channels/><RequestButton id="hero-request"/></div>
     </div>
   </div>
   <Note>{labels.disclosure}</Note>
 </section>
}

function Extension({label,children}:{label:string;children:ReactNode}){
 return <details className="extension"><summary>{label}<Icon name="down"/></summary>{children}</details>
}
function Phases({rows,from=1}:{rows:Phase[];from?:number}){
 return <ol start={from} className="phases">
   {rows.map((entry,i)=><li key={entry.id} data-record={entry.id}>
    <span className="num" aria-hidden="true">{String(i+from).padStart(2,'0')}</span>
    <div><h3>{entry.label}</h3><p>{entry.body}</p><Example yes={entry.origin==='illustrative'&&content.phases.some(p=>p.origin==='verified')}/></div>
   </li>)}
 </ol>
}
function Workshop(){
 const rows=content.phases
 return <section id="workshop" aria-labelledby="workshop-title" tabIndex={-1} className="chapter inset">
   <div className="lead-column">
    <p className="eyebrow">{navigation[4].label}</p>
    <h2 id="workshop-title">От эскиза до установки</h2>
    <a className="under" href="#cost">{labels.prices}<Icon name="arrow"/></a>
   </div>
   <div className="shelf">
    <Phases rows={rows.slice(0,limits.phases)}/>
    {rows.length>limits.phases&&<Extension label="Все этапы"><Phases from={limits.phases+1} rows={rows.slice(limits.phases)}/></Extension>}
    <Note show={illustrative(rows)}/>
   </div>
 </section>
}
function Bill({bill}:{bill:Estimate}){
 const demo=bill.origin==='illustrative'
 return <article className="bill" data-record={bill.id}>
   <h3>{bill.label}<Example yes={demo}/></h3>
   <dl>{bill.lines.map(row=><div key={row.id}><dt>{row.label}</dt><dd>{rubles(row.amount)}</dd></div>)}
   <div className="total"><dt>Итого</dt><dd>{rubles(bill.total)}</dd></div></dl>
   <p>{bill.exclusions}</p>
   <Note show={demo}>{labels.sampleCost} {labels.disclosure}</Note>
 </article>
}
function Cost(){
 const [first,...rest]=content.estimates
 return <section id="cost" tabIndex={-1} aria-labelledby="cost-title" className="chapter inset">
   <div className="lead-column">
    <p className="eyebrow">{navigation[2].label}</p>
    <h2 id="cost-title">Из чего складывается стоимость</h2>
    <RequestButton type="price"/>
   </div>
   <div className="shelf">
    <Bill bill={first}/>
    {rest.length>0&&<Extension label="Ещё сметы">{rest.map(row=><Bill key={row.id} bill={row}/>)}</Extension>}
   </div>
 </section>
}
function QuestionRow({q}:{q:Question}){
 return <details className="question" data-record={q.id}>
   <summary><span>{q.label}<Example yes={q.origin==='illustrative'&&content.questions.some(r=>r.origin==='verified')}/></span><Icon name="down"/></summary>
   <div><p>{q.answer}</p><QuestionButton id={q.id}/></div>
 </details>
}
function Faq(){
 const rows=content.questions,each=(q:Question)=><QuestionRow key={q.id} q={q}/>
 return <section id="faq" aria-labelledby="faq-title" tabIndex={-1} className="chapter inset">
   <div className="lead-column">
    <p className="eyebrow">{navigation[3].label}</p>
    <h2 id="faq-title">Что нужно знать заранее?</h2>
   </div>
   <div className="shelf">
    {rows.slice(0,limits.questions).map(each)}
    {rows.length>limits.questions&&<Extension label="Все вопросы">{rows.slice(limits.questions).map(each)}</Extension>}
    <Note show={illustrative(rows)}/>
   </div>
 </section>
}
function ContactFacts(){
 const all=content.contacts
 if(!all.length)return null
 const primary=all.filter((x,i)=>all.findIndex(y=>y.kind===x.kind)===i), overflow=all.filter(c=>!primary.includes(c))
 const line=(c:typeof all[number])=><p data-record={c.id} key={c.id}><span>{c.label}:</span> {c.value}</p>
 return <div className="contact-facts">{primary.map(line)}
   {overflow.length>0&&<Extension label="Все контакты">{overflow.map(line)}</Extension>}
 </div>
}
function Coda(){
 return <div className="coda" id="closing-scene">
   <div className="fragment"><Layer id="coda-stone" shape="coda" sizes="(max-width:760px) 76vw, 60vw"/></div>
   <section id="contacts" tabIndex={-1} aria-labelledby="contacts-title">
     <span className="side-label" aria-hidden="true">{navigation[5].label}</span>
     <h2 id="contacts-title"><Layer id="lettering-finale" shape="finaltype" sizes="(max-width:760px) 85vw, (max-width:1080px) 44.1vw, 40vw" alt={identity.contactTitle}/></h2>
     <p className="pitch">{identity.pitch}</p>
     <ContactFacts/>
     <details id="help"><summary><Icon name="info"/>{labels.help}</summary>
       <p>Выберите тему, отметьте нужные работы и добавьте свой вопрос. Проверьте текст и скопируйте его. Адрес получателя вы выбираете сами.</p>
     </details>
     <div className="action-line"><RequestButton className="pill light"/><a className="pill" href="#variants">{labels.seeModels}</a></div>
     <Note>{labels.draftNotice}</Note>
   </section>
   <footer id="colophon">
     <div><a className="pill" href="#top">В начало<Icon name="up" size={16}/></a><Channels/></div>
     <Nav footer/>
     <div><Monogram foot/><p>{identity.status}</p></div>
     <Note/>
   </footer>
 </div>
}
export default function Home(){
 return <RequestProvider>
   <Veil/>
   <a className="skip" href="#hero-request">К запросу</a>
   <div className="world" id="top" tabIndex={-1}>
     <div className="grid-lines" data-layer="guides" aria-hidden="true"><i/><i/><i/><i/><i/></div>
     <Header/>
     <main>
       <Hero/>
       <div id="process">
         <div id="sequence"><div id="vista" tabIndex={-1} role="group" aria-label="Варианты, состав работ и этапы">
           <Variants/>
           <Services/>
           <Workshop/>
         </div></div>
         <div id="estimate-scene"><Cost/></div>
       </div>
       <Faq/>
     </main>
     <Coda/>
   </div>
   <Motion/>
 </RequestProvider>
}
