import type { Metadata } from "next"
import localFont from "next/font/local"
import { workshop as w } from "./content"
import "./style.css"

const forum = localFont({src:[
  {path:"../node_modules/@fontsource/forum/files/forum-cyrillic-400-normal.woff2",weight:"400"},
  
], variable:"--roman",display:"swap", fallback:["Georgia","serif"]})
const sans = localFont({src:[
  {path:"../node_modules/@fontsource-variable/source-sans-3/files/source-sans-3-cyrillic-wght-normal.woff2",weight:"200 900"},
  
], variable:"--sans",display:"swap",fallback:["Arial","sans-serif"]})
export const metadata: Metadata = {
  title:w.hero+" · "+w.brand,
  description:"Сравните формы памятников и подготовьте вопросы о камне, гравировке и установке для разговора с мастерской.",
  robots:{index:false,follow:false}
}
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){
  return <html lang="ru" className={forum.variable+" "+sans.variable}><body>{children}</body></html>
}
