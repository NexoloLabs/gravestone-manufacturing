import type {ReactNode} from 'react'
import {labels} from '../data/content'
const paths={
  left:'M14 5 7 12l7 7', right:'m10 5 7 7-7 7',down:'m5 9 7 7 7-7',close:'M5 5l14 14m0-14L5 19',
  arrow:'M2 12h19m-6-6 6 6-6 6',up:'M12 21V3m-6 6 6-6 6 6',
  telegram:'m2 11 19-8-4 18-7-6 7-8-10 6-5-2Zm8 4-1 4 3-2',
  max:'M4 20l1-5a9 9 0 1 1 4 5ZM8 12a4 4 0 1 1 4 4h-3l1-1',
  whatsapp:'M4 21l1-5a9 9 0 1 1 4 4ZM8 8l2-1 1 3-1 1c1 2 2 3 4 3l1-1 3 1-1 2q-1 2-5 0-5-3-4-8Z',
  info:'M12 3a9 9 0 1 0 .1 0ZM12 11v5m0-9v1',
  copy:'M5 15H3V3h12v2M8 8h13v13H8Z', tick:'m4 12 5 5L20 6',
}
export function Icon({name,size=19}:{name:keyof typeof paths|'menu';size?:number}){
  return <svg data-icon={name} aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" focusable="false">
    {name==='menu'?Array.from({length:9},(_,i)=><circle key={i} cx={4+8*(i%3)} cy={4+8*Math.floor(i/3)} r="1.75" fill="currentColor"/>):
      <path d={paths[name]} stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round"/>}
  </svg>
}
export function Note({children,show=true}:{children?:ReactNode;show?:boolean}){
  return show?<p className="notice" data-proof="illustrative">{children??labels.disclosure}</p>:null
}
export function Counter({n,total}:{n:number;total:number}){
  return <span className="counter" aria-live="polite">{String(n).padStart(2,'0')} <span>/</span> {String(total).padStart(2,'0')}</span>
}
export function Example({yes}:{yes:boolean}){return yes?<span className="example">{labels.example}</span>:null}

