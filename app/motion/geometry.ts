export type Cleanup=()=>void
export const clamp=(n:number,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n))
export const smooth=(x:number)=>{const t=clamp(x);return t*t*(3-2*t)}
export const range=(x:number,a:number,b:number)=>smooth((x-a)/(b-a))
export const ids=['variants','services','workshop'] as const
export const el=(id:string)=>document.getElementById(id)!
export const find=<T extends Element=HTMLElement>(selector:string,root:ParentNode=document)=>Array.from(root.querySelectorAll<T>(selector))
export const layout='(min-width:1024px) and (min-height:600px)'
export const precise=layout+' and (hover:hover) and (pointer:fine)'
export const mixed='(any-hover:hover) and (any-pointer:fine)'
export const reduce='(prefers-reduced-motion: reduce)'
// Primary touch, tablet layout and an actively used touchscreen are distinct.
// A desktop with touch hardware may use its fine pointer without restrictions.
export const desktopLayout=()=>matchMedia(layout).matches&&!/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)
export const fine=()=>{
 if(!desktopLayout())return false
 const input=document.documentElement.dataset.input
 if(input==='touch')return false
 // Some detach/reattach sequences temporarily report neither coarse nor fine.
 // A real mouse movement can confirm the mode in that indeterminate case.
 return matchMedia(precise).matches||input==='mouse'&&(matchMedia(mixed).matches||!matchMedia('(any-pointer:coarse)').matches)
}
export const calm=()=>matchMedia(reduce).matches
export const write=(e:HTMLElement|SVGElement,k:string,v:string)=>{
 if(e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v)
}
export type Reading={id:string;cover?:number;released?:number}
export type Stage={
 target:(id:string,pose?:Reading)=>number|null
 reading:()=>Reading|null
 update:()=>void
 refresh:()=>void
 destroy:()=>void
}
export const chapterControls=(pane:ParentNode)=>find<HTMLElement>('button:enabled,input:enabled,[tabindex="0"],summary,a[href]',pane)
 .filter(x=>x.tabIndex>=0&&x.getClientRects().length>0)
export const estimateHold=(height:number)=>Math.round(clamp(height*.14,90,150))
export function camera(sizes:number[],h:number){
 // Allocate reading distance from the *current* three compositions. Longer
 // headings and longer service descriptions need a longer hold, not a smaller font.
 const [v,s,w]=sizes
 const parts=[.5*v+.16*h,.39*h+.22*(v+s),.56*s+.18*h,.35*h+.24*(s+w),.5*w+.20*h]
 const travel=Math.round(parts.reduce((a,b)=>a+b,0))
 const [a,b,c,d]=parts.map((_,n)=>parts.slice(0,n+1).reduce((x,y)=>x+y,0)/travel)
 return {travel,a,b,c,d,stops:[a*.46,(b+c)/2,(d+1)/2]}
}
