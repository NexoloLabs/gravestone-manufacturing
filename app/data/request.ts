import {content,labels,commands,zones,subjects,illustrative} from './content.ts'
export type Slot='one'|'row'|'stack'
export type Inscription={slot:Slot; reserve:boolean}
export type Survey=Partial<Record<keyof typeof zones,keyof typeof commands>>
export type Draft={
  subject:keyof typeof subjects;model:string; services:string[];note:string
  facsimile: Inscription|null; choices:Survey; price:boolean; question:string
}
export const initial=():Draft=>({subject:'unsure',model:'',services:[],note:'',facsimile:null,choices:{},price:false,question:''})
export function summarizeLayout({slot,reserve}:Inscription):string{
  if(slot==='one')return 'Одно поле для надписи.'
  return 'Две надписи '+(slot==='row'?'рядом':'друг под другом')+(reserve?', второе поле оставить свободным.':'.')
}
export function summarizeSurvey(answers:Survey):string{
  const result:string[]=[]
  for(const key of Object.keys(commands) as (keyof typeof commands)[]){
    const names=(Object.keys(zones) as (keyof typeof zones)[]).filter(z=>answers[z]===key).map(z=>z==='fence'&&key!=='ask'?'ограду':zones[z].toLowerCase())
    if(names.length)result.push((key==='ask'?'Нужна оценка мастера':commands[key])+': '+names.join(', ')+'.')
  }
  return result.join(' ')
}
export function setModel(d:Draft,id:string):Draft{
  const selected=content.models.find(m=>m.id===id)
  return {...d,model:selected?.id||'',subject:selected?'new':d.subject,
    facsimile:selected?.id===d.model?d.facsimile:null}
}
export function changeSubject(d:Draft,subject:Draft['subject']):Draft{
  const reset=subject==='existing'||subject==='unsure'
  return {...d,subject,model:reset?'':d.model,facsimile:reset?null:d.facsimile,
    services:subject==='existing'?d.services.filter(id=>!['carving','sets'].includes(id)):d.services}
}
export function service(d:Draft,id:string,include=true):Draft{
  const services=include?[...new Set([...d.services,id])]:d.services.filter(v=>v!==id)
  const updated={...d,services,choices:services.includes('landscape')?d.choices:{}}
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
    d.facsimile?summarizeLayout(d.facsimile):'',
    services.length?'Работы: '+services.map(s=>s.label.toLowerCase()).join(', ')+'.':'',
    summarizeSurvey(d.choices),
    d.price?labels.pricingText:'',
    faq?.label, d.note.trim(),
    demo?'Варианты взяты из демонстрационного примера. Наличие и условия нужно уточнить.':'',
  ].filter(Boolean).join('\n')
}

