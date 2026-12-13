import Image from 'next/image'
import {art} from '../data/art'

export type Shape=keyof typeof art
type LayerProps={id:string; shape:Shape; sizes:string; critical?:boolean; eager?:boolean; alt?:string; className?:string}
export function Layer({id,shape,sizes,alt='',critical=false,eager=false,className=''}:LayerProps){
 const a=art[shape]
 return <Image alt={alt} {...a} sizes={sizes} data-layer={id} data-shape={shape} data-original={a.src} className={'layer '+className}
   quality={['titleLeft','titleAxis','titleRight','chapter','finaltype','wordmark','seal'].includes(shape)?95:85}
   {...(critical?{preload:true,fetchPriority:'high' as const}:eager?{loading:'eager' as const,fetchPriority:'low' as const}:{loading:'lazy' as const})}/>
}
