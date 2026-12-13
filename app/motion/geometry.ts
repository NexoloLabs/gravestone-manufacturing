export type Cleanup=()=>void
export const clamp=(n:number,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n))
export const smooth=(x:number)=>{const t=clamp(x);return t*t*(3-2*t)}
export const range=(x:number,a:number,b:number)=>smooth((x-a)/(b-a))
export const ids=['variants','services','workshop'] as const
export const el=(id:string)=>document.getElementById(id)!
export const find=<T extends Element=HTMLElement>(selector:string,root:ParentNode=document)=>Array.from(root.querySelectorAll<T>(selector))
export const precise='(min-width:1024px) and (min-height:600px) and (hover:hover) and (pointer:fine)'
export const reduce='(prefers-reduced-motion: reduce)'
export const fine=()=>matchMedia(precise).matches && !navigator.maxTouchPoints && !/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)
export const calm=()=>matchMedia(reduce).matches
export const write=(e:HTMLElement|SVGElement,k:string,v:string)=>{
 if(e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v)
}
export type Stage={
 target:(id:string)=>number|null
 refresh:()=>void
 destroy:()=>void
}
export function camera(sizes:number[],h:number){
 // Allocate reading distance from the *current* three compositions. Longer
 // headings and longer service descriptions need a longer hold, not a smaller font.
 const [v,s,w]=sizes
 const parts=[.40*v+.13*h,.34*h+.20*(v+s),.42*s+.16*h,.30*h+.20*(s+w),.39*w+.17*h]
 const travel=Math.round(parts.reduce((a,b)=>a+b,0))
 const [a,b,c,d]=parts.map((_,n)=>parts.slice(0,n+1).reduce((x,y)=>x+y,0)/travel)
 return {travel,a,b,c,d,stops:[a*.46,(b+c)/2,(d+1)/2]}
}
