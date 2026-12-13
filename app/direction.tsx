"use client"

import {useEffect} from "react"

const clamp=(progress:number)=>Math.max(0,Math.min(1,progress))

// Motion only decorates existing content. Selection, anchors and the request stay native.
export function Direction(){
  useEffect(()=>{
    const root=document.documentElement
    const hero=document.querySelector<HTMLElement>("#home")
    const scene=document.querySelector<HTMLElement>(".archive")
    const curve=document.querySelector<SVGPathElement>(".orbit path")
    const closeup=document.querySelector<HTMLElement>(".study-art")
    const ornament=document.querySelector<HTMLElement>(".ornament")
    const stone=document.querySelector<HTMLImageElement>(".stone img[data-art=obelisk]")
    const dialog=document.querySelector<HTMLDialogElement>(".editor")
    const reduce=matchMedia("(prefers-reduced-motion: reduce)")
    const mouse=matchMedia("(min-width:941px) and (hover:hover) and (pointer:fine)")
    const small=matchMedia("(max-width:940px), (pointer:coarse)")
    const life=new AbortController()
    const signal=life.signal
    const images=new Map<HTMLImageElement,HTMLElement>()
    for(const slot of [ornament,closeup]){
      const img=slot?.querySelector<HTMLImageElement>("img")
      if(slot&&img)images.set(img,slot)
    }
    let frame=0,departed=false,running=false,entered=false
    const decoded=new Map<HTMLImageElement,string>()
    const waiting=new Map<HTMLImageElement,string>()
    const handles=[...images.keys(),...(stone?[stone]:[])]
    const local=ornament?.querySelector<HTMLImageElement>("img")
    function finish(){
      ornament?.removeAttribute("data-glint")
    }
    function clear(){
      finish()
      root.removeAttribute("data-mouse")
      root.removeAttribute("data-motion")
      curve?.style.removeProperty("--trace")
      curve?.style.removeProperty("--lift")
      closeup?.style.removeProperty("--band")
      closeup?.style.removeProperty("--level")
      if(frame)cancelAnimationFrame(frame)
      frame=0
    }
    function readImage(img:HTMLImageElement){
      const src=img.currentSrc
      if(!src||waiting.get(img)===src||decoded.get(img)===src)return
      const slot=images.get(img)
      slot?.style.removeProperty("--alpha")
      if(!img.complete||!img.naturalWidth)return
      waiting.set(img,src)
      img.decode().then(()=>{
        if(signal.aborted||img.currentSrc!==src||waiting.get(img)!==src)return
        decoded.set(img,src)
        slot?.style.setProperty("--alpha","url("+JSON.stringify(src)+")")
        schedule()
      }).catch(()=>{
        if(slot&&img.currentSrc===src)slot.style.removeProperty("--alpha")
      }).finally(()=>{
        if(waiting.get(img)===src)waiting.delete(img)
      })
    }
    function refresh(){
      frame=0
      if(!running||signal.aborted)return
      const viewport=window.innerHeight
      const boundary=hero?.getBoundingClientRect()
      const a=scene?.getBoundingClientRect()
      const b=closeup?.getBoundingClientRect()
      const compact=small.matches
      if(!entered&&boundary&&boundary.top<-.3*viewport)entered=true
      if(boundary&&boundary.bottom<.2*viewport)finish()
      if(!entered&&local&&stone&&boundary&&decoded.has(stone)&&decoded.has(local)){
        entered=true
        if(boundary.top>-.14*viewport&&(!location.hash||location.hash==="#home")){
          ornament?.setAttribute("data-glint","")
        }
      }
      if(curve&&a){
        const p=clamp((viewport*1.04-(a.top+a.height*.25))/(viewport*.6))
        const f=p*p*(3-2*p)
        // Each dash starts afresh at a gap; a continuous curve would cut across the stone.
        const end=(compact ? .78 : .98)*(1-f)
        curve.style.setProperty("--trace",end.toFixed(4))
        curve.style.setProperty("--lift",String((compact ? .52 : .32)+(compact ? .48 : .68)*f))
      }
      if(closeup&&b){
        const p=clamp((viewport*.95-(b.top+b.height*.5))/(viewport*.8))
        closeup.style.setProperty("--band",(110-120*p).toFixed(2)+"%")
        closeup.style.setProperty("--level",(Math.sin(p*Math.PI)*(compact ? .28 : .4)).toFixed(3))
      }
    }
    function schedule(){
      if(!frame&&running&&!signal.aborted)frame=requestAnimationFrame(refresh)
    }
    function measure(){
      if(!running)return
      for(const img of handles)readImage(img)
      schedule()
    }
    function reconcile(){
      if(signal.aborted)return
      running=!departed&&!document.hidden&&!reduce.matches&&!dialog?.open
      if(!running){
        if(reduce.matches||dialog?.open||departed)entered=true
        clear()
        return
      }
      root.dataset.motion="on"
      if(!mouse.matches)root.removeAttribute("data-mouse")
      measure()
    }
    function pointer(event:PointerEvent){
      if(running&&mouse.matches&&event.pointerType==="mouse"){
        if(!root.hasAttribute("data-mouse"))root.dataset.mouse="true"
      }else root.removeAttribute("data-mouse")
    }
    for(const img of handles){
      img.addEventListener("load",measure,{signal})
      img.addEventListener("error",()=>{
        decoded.delete(img)
        waiting.delete(img)
        images.get(img)?.style.removeProperty("--alpha")
        if(img===local||img===stone)finish()
      },{signal})
    }
    ornament?.addEventListener("animationend",finish,{signal})
    for(const query of [reduce,mouse,small])query.addEventListener("change",reconcile,{signal})
    const observer=new ResizeObserver(measure)
    for(const element of [hero,scene,closeup,document.body])if(element)observer.observe(element)
    const modal=new MutationObserver(reconcile)
    if(dialog)modal.observe(dialog,{attributes:true,attributeFilter:["open"]})
    window.addEventListener("scroll",schedule,{signal,passive:true})
    window.addEventListener("resize",measure,{signal,passive:true})
    window.addEventListener("pageshow",()=>{departed=false;reconcile()},{signal})
    window.addEventListener("pagehide",()=>{departed=true;reconcile()},{signal})
    document.addEventListener("visibilitychange",reconcile,{signal})
    document.addEventListener("pointermove",pointer,{signal,passive:true})
    document.addEventListener("pointerdown",pointer,{signal,passive:true})
    document.fonts.ready.then(()=>{if(!signal.aborted)measure()})
    reconcile()
    return ()=>{
      running=false
      life.abort()
      observer.disconnect()
      modal.disconnect()
      clear()
      for(const slot of images.values())slot.style.removeProperty("--alpha")
      decoded.clear()
      waiting.clear()
    }
  },[])
  return null
}
