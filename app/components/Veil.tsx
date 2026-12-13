import {identity} from '../data/content'

// Boot enhancement is restricted to this route. No JS => the server HTML remains open.
// The watchdog is an exit if hydration never runs, never a successful loading signal.
const start = `(() => {
 const root = document.documentElement;
 root.dataset.boot = 'waiting';
 window.setTimeout(() => {
   if (root.dataset.boot === 'waiting' && !root.dataset.coordinator) {
     delete root.dataset.boot; root.dataset.delivery = 'static';
   }
 }, 12000);
})();`

export function Veil(){
 return <>
   <div id="veil">
    <div role="status" aria-busy="true">
     <span>{identity.name}</span>
     <div className="thread" aria-hidden="true"><i/></div>
     <small>Загрузка</small>
    </div>
    <div role="alert" hidden>
      <p>Не удалось подготовить страницу. Проверьте соединение и повторите загрузку.</p>
      <button className="pill" type="button">Загрузить снова</button>
    </div>
   </div>
   <script dangerouslySetInnerHTML={{__html:start}}/>
 </>
}
