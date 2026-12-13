import type { Metadata } from 'next'
import localFont from 'next/font/local'
import './global.css'
import {identity} from './data/content'
const serif=localFont({src:'./fonts/cormorant-garamond.woff2',weight:'500',display:'swap',adjustFontFallback:'Times New Roman',variable:'--serif-face'})
const body=localFont({src:[{path:'./fonts/source-sans-regular.woff2',weight:'400'},{path:'./fonts/source-sans-medium.woff2',weight:'500'}],variable:'--sans-face',display:'swap',adjustFontFallback:'Arial'})
export const metadata:Metadata={
  title:identity.title+' из гранита | Демонстрация мастерской',
  description:'Примеры памятников, гравировки и благоустройства. Составьте черновик вопроса о работах и их стоимости.',
  robots:{index:false,follow:false},
}
export default function RootLayout({children}:{children:React.ReactNode}){
 return <html lang="ru" className={body.variable+' '+serif.variable}><body>{children}</body></html>
}

