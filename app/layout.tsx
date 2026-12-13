import type { Metadata } from 'next'
import localFont from 'next/font/local'
import './global.css'
import './motion/motion.css'
import './motion/engraving.css'
import {identity} from './data/content'
const serif=localFont({src:'./fonts/cormorant-garamond.woff2',weight:'500',display:'swap',adjustFontFallback:'Times New Roman',variable:'--serif-face'})
const body=localFont({src:[{path:'./fonts/source-sans-regular.woff2',weight:'400'},{path:'./fonts/source-sans-medium.woff2',weight:'500'}],variable:'--sans-face',display:'swap',adjustFontFallback:'Arial'})
export const metadata:Metadata={
  title:identity.title+' из гранита | Демонстрация мастерской',
  description:'Примеры памятников, гравировки и благоустройства. Составьте черновик вопроса о работах и их стоимости.',
  robots:{index:false,follow:false},
}
// Keep the preview sheet cacheable and out of the duplicated, inline RSC
// document. React hoists this managed stylesheet into the document head.
const previews='/art/static-views.css'
export default function RootLayout({children}:{children:React.ReactNode}){
 return <html suppressHydrationWarning lang="ru" className={body.variable+' '+serif.variable}><body><link rel="stylesheet" href={previews} precedence="low"/>{children}</body></html>
}
