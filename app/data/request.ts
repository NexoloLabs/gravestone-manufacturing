import {content,labels,subjects,illustrative} from './content.ts'
export type Draft={
  subject:keyof typeof subjects;model:string; services:string[];note:string
  price:boolean; question:string
}
export const initial=():Draft=>({subject:'unsure',model:'',services:[],note:'',price:false,question:''})
export function setModel(d:Draft,id:string):Draft{
  const selected=content.models.find(m=>m.id===id)
  return {...d,model:selected?.id||'',subject:selected?'new':d.subject}
}
export function changeSubject(d:Draft,subject:Draft['subject']):Draft{
  const reset=subject==='existing'||subject==='unsure'
  return {...d,subject,model:reset?'':d.model,
    services:subject==='existing'?d.services.filter(id=>!['carving','sets'].includes(id)):d.services}
}
export function service(d:Draft,id:string,include=true):Draft{
  const services=include?[...new Set([...d.services,id])]:d.services.filter(v=>v!==id)
  const updated={...d,services}
  if(include&&['carving','sets'].includes(id)&&d.subject==='existing') updated.subject='new'
  return updated
}
export function message(d:Draft):string{
  const model=content.models.find(m=>m.id===d.model)
  const services=content.services.filter(s=>d.services.includes(s.id))
  const faq=content.questions.find(q=>q.id===d.question)
  const demo=illustrative([...services,...(model?[model]:[]),...(faq?[faq]:[])])
  return [
    'Здравствуйте!',
    d.subject==='new'?'Хочу обсудить новый памятник.':d.subject==='existing'?'Нужны работы на существующем месте.':'Помогите, пожалуйста, определить состав работ.',
    model?'Вариант для обсуждения: '+model.label.toLowerCase()+'.':'',
    services.length?'Работы: '+services.map(s=>s.label.toLowerCase()).join(', ')+'.':'',
    d.price?labels.pricingText:'',
    faq?.label, d.note.trim(),
    demo?'Варианты взяты из демонстрационного примера. Наличие и условия нужно уточнить.':'',
  ].filter(Boolean).join('\n')
}

