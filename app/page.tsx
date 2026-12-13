import {Direction} from "./direction"
import {Arrow,Art,Folio,Logo,Monument} from "./art"
import {forms, topics, workshop as w} from "./content"
import {Studio, RequestLink, Miniatures, Archive, Survey, Navigation} from "./studio"

export default function Home(){
  return <Studio>
    <Direction/>
    <div className="backplate" aria-hidden="true"><i/><i/><i/><i/><i/></div>
    <a className="skip" href="#forms">К выбору формы</a>
    <main>
      <section id="home" className="hero" aria-labelledby="heading">
        <header className="masthead">
          <Logo/>
          <nav aria-label="Разделы">{w.nav.map(n=><a href={n.href} key={n.href}>{n.label}</a>)}</nav>
          <div className="utility"><RequestLink cls="inline top-link">Запрос</RequestLink><Navigation/></div>
        </header>
        <Folio id="01" text="Мастерская"/>
        <div className="word-stage">
          <div className="epigraph">{w.preface}</div>
          <div className="word" aria-hidden="true">{w.poster}</div>
        </div>
        <Monument/>
        <div className="offer">
          <h1 id="heading">{w.hero}</h1>
          <p>{w.introduction}</p>
          <RequestLink cls="inline primary">{w.link}<Arrow/></RequestLink>
        </div>
        <Miniatures/>
        <div className="plate-caption" aria-hidden="true">Изделие <span/> 01</div>
        <a href="#forms" className="down"><span>К формам</span><Arrow/></a>
      </section>
      <section id="forms" className="forms" aria-labelledby="forms-title">
        <Folio id="02" text="Формы"/>
        <h2 className="sr-only" id="forms-title">{w.formName}</h2>
        <Archive/><noscript>{forms.map(f=><p className="choice" key={f.id}>{f.name}. {f.description}</p>)}</noscript>
      </section>
      <section id="estimate" aria-labelledby="estimate-title" className="estimate">
        <Folio id="03" text="Детали"/>
        <h2 className="display" id="estimate-title">{w.estimateHeading}</h2>
        <Survey study={<div className="study-art"><Art name="sprig" alt="Рельефная бронзовая ветвь, декоративная деталь."/></div>}/>
        <noscript>{topics.map(t=><p key={t.id}>{t.name}. {t.question}</p>)}</noscript>
      </section>
      <section id="begin" className="closing" aria-labelledby="closing-title">
        <Folio id="04" text="Запрос"/>
        <div className="fragment"><Art name="relief" alt="Иллюстрация резного растительного рельефа на граните"/></div>
        <div className="conversation">
          <h2 className="display" id="closing-title">{w.closing.map(x=><span key={x}>{x}</span>)}</h2>
          <p>{w.about}</p>
          <div className="actions"><RequestLink cls="pill solid">{w.link}</RequestLink><a className="pill" href="#forms">К формам</a></div>
        </div>
        <footer>
          <div className="foot-left"><a className="back" href="#home"><Arrow/>Наверх</a></div>
          <nav aria-label="Нижнее меню">{w.nav.map(n=><a key={n.href} href={n.href}>{n.label}</a>)}{w.contacts?<a href={"tel:"+w.contacts.phone}>{w.contacts.display}</a>:null}</nav>
          <Logo stamp/>
        </footer>
      </section>
      <noscript>
        <style>{".models,.pager,.mini small,.archive,.choice[aria-live],.tabs,.study{display:none!important}.mini{justify-content:center}.note-line{justify-content:center}"}</style>
      </noscript>
      <section id="manual" tabIndex={-1}><h2>Запрос мастеру</h2><p>{w.requestPreface} {w.requestBody}</p><p>Чтобы использовать этот текст, выделите и скопируйте его. Ничего не отправлено.</p><a className="back" href="#home"><Arrow/>Наверх</a></section>
    </main>
  </Studio>
}
