import test from 'node:test'
import assert from 'node:assert/strict'
import {normalize,examples,empty,limits,content,rubles,channels} from '../app/data/content.ts'
import {initial,service,setModel,message,changeSubject,summarizeLayout,summarizeSurvey} from '../app/data/request.ts'

test('Illustrative capacity and verified overflow stay separate; empty contacts stay empty',()=>{
  assert.deepEqual(normalize(empty),examples)
  for(const key of ['models','services','phases','estimates','questions'] as const){
    const C=limits[key]
    for(const n of [0,1,C-1,C,C+1,15]){
      const known=Array.from({length:n},(_,i)=>({...examples[key][0],id:'verified-'+i,label:'Вариант '+i,origin:'verified'}))
      const result=normalize({...empty,[key]:known})[key]
      assert.equal(result.length,Math.max(C,n))
      assert.equal(result.filter(x=>x.origin==='verified').length,n)
      assert.equal(result.filter(x=>x.origin==='illustrative').length,Math.max(C-n,0))
      assert.equal(new Set(result.map(x=>x.id)).size,result.length)
    }
  }
  assert.equal(normalize({...empty,contacts:[{id:'p',value:'тест',label:'телефон',kind:'phone',origin:'illustrative'}]}).contacts.length,0)
})
test('Costs are illustrative and never budgets',()=>{
 for(const b of content.estimates)assert.equal(b.lines.reduce((a,x)=>a+x.amount,0),b.total)
 assert.equal(rubles(70000),'70 000 ₽')
 assert.doesNotMatch(message({...initial(),price:true}),/[0-9₽]/)
 assert.match(message({...initial(),price:true}),/стоимость/)
})
test('A later goal cannot retain an incompatible selection',()=>{
 const d=setModel(initial(),'pair')
 const entry={...d,note:'Свой вопрос',facsimile:{slot:'row' as const,reserve:true}}
 assert.equal(setModel(entry,'solo').facsimile,null)
 const changed=changeSubject(service(service(entry,'carving'),'fitting'),'existing')
 assert.equal(changed.model,'')
 assert.equal(changed.facsimile,null)
 assert.equal(changed.note,entry.note)
 assert.deepEqual(changed.services,['fitting'])
 assert.doesNotMatch(message(changed),/две надписи/i)
})
test('Reservation, explicit omissions and grouping',()=>{
 assert.equal(summarizeLayout({slot:'one',reserve:true}),'Одно поле для надписи.')
 assert.match(summarizeLayout({slot:'row',reserve:true}),/рядом, второе поле/)
 assert.match(summarizeLayout({slot:'stack',reserve:false}),/друг под другом/)
 assert.equal(summarizeSurvey({}),'')
 const d={...service(initial(),'landscape'),choices:{base:'keep' as const,paving:'ask' as const,garden:'replace' as const}}
 assert.match(message(d),/Оставить: основание. Заменить: цветник. Нужна оценка мастера: покрытие./)
 assert.doesNotMatch(message(d),/ограда/)
 assert.deepEqual(service(d,'landscape',false).choices,{})
})
test('Empty draft is useful and choice controls never address a real recipient',()=>{
 assert.match(message(initial()),/определить состав работ/)
 assert.doesNotMatch(message(initial()),/Одиночный/i)
 assert.equal(channels.length,3)
 for(const c of channels)assert.equal(c.destination,null)
})
