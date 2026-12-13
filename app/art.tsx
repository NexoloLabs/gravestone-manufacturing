import Image from "next/image"
import { workshop as w } from "./content"

export function Arrow({left=false}:{left?:boolean}){
  return <svg className={"arrow"+(left?" left":"")} width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4.6 12H19M13 6l6 6-6 6" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/></svg>
}
export function Art({name,cls="",alt="",priority=false,small=false}:{name:string;cls?:string;alt?:string;priority?:boolean;small?:boolean}){
  const asset="/art/"+name
  const source=asset+(small?"-s":"")+".avif"
  const picture=<Image alt={alt} decoding={name==="disk"||name==="mount"?"sync":"async"} className={cls} data-art={name} unoptimized src={source} fill fetchPriority={name==="obelisk"?"high":undefined} loading={priority?"eager":"lazy"}/>
  const variants:Record<string,[string,string]>={
    obelisk:["460 700 940","(max-width:740px) min(53vw,24svh), (max-width:940px) 36vw, min(32vw,44svh)"],
    disk:["680 1024 1400","(max-width:740px) min(68vw,31svh), (max-width:940px) 46vw, min(42vw,57svh)"],
    mount:["680 1024 1340","(max-width:740px) min(56vw,26svh), (max-width:940px) 38vw, min(34vw,47svh)"],
    single:["330 220 640","(max-width:740px) 23vw, 14vw"],
    paired:["360 274 690","(max-width:740px) 29vw, 15vw"],
    ensemble:["380 310 720","(max-width:740px) 29vw, 15vw"],
    sprig:["265 400 860",small?"(max-width:740px) min(21vw,10svh), min(13vw,18svh)":"(max-width:740px) 36vw, 20vw"],
    relief:["730 1080 1105","(max-width:740px) 87vw, 56vw"],
    sign:["0 124 230","(max-width:740px) 48px, 60px"]
  }
  if(!variants[name]||(small&&name!=="sprig"))return picture
  const [widths,sizes]=variants[name]
  const srcSet=widths.split(" ").map((w,i)=>w==="0"?"":asset+["-m","-s",""][i]+".avif "+w+"w").filter(Boolean).join(", ")
  return <picture><source srcSet={srcSet} sizes={sizes} type="image/avif"/>{picture}</picture>
}
export function Logo({stamp=false}:{stamp?:boolean}){
  return <a className={"signature"+(stamp?" stamp":"")} href="#home" aria-label={w.brand+" — в начало"}><span className="seal"><Art name="sign" priority={!stamp}/></span><span className="sig-name">{w.brand}</span></a>
}
export function Monument(){
  return <figure className="monument">
    <div className="plate"><Art name="disk" priority/><i className="cast"/><i className="contact"/></div>
    <div className="mount"><Art name="mount" priority/><i className="seam"/></div>
    <div className="stone"><Art name="obelisk" priority alt="Светлая каменная драпировка на тёмной стеле, иллюстрация."/><div className="ornament"><Art name="sprig" small priority alt="Бронзовая ветвь на лицевой стороне"/></div></div>
  </figure>
}
export function Folio({id,text}:{id:string;text:string}){
  return <p className="folio" aria-hidden="true"><span>{id}</span><b/>{text}</p>
}
