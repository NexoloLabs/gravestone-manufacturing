import test from 'node:test'
import assert from 'node:assert/strict'
import {normalize,examples,empty,limits,content,rubles,channels} from '../app/data/content.ts'
import {initial,service,setModel,message,changeSubject} from '../app/data/request.ts'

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
 const entry={...d,note:'Свой вопрос'}
 const changed=changeSubject(service(service(entry,'carving'),'fitting'),'existing')
 assert.equal(changed.model,'')
 assert.equal(changed.note,entry.note)
 assert.deepEqual(changed.services,['fitting'])
 assert.doesNotMatch(message(changed),/две надписи/i)
})
test('Only ordinary service details, model, price, FAQ and free text enter the draft',()=>{
 const d=service(setModel(initial(),'pair'),'landscape')
 assert.deepEqual(Object.keys(d).sort(),['model','note','price','question','services','subject'])
 assert.match(message(d),/двойной/)
 assert.match(message(d),/благоустройство/)
 assert.doesNotMatch(message(service(d,'landscape',false)),/благоустройство/)
 const plain=service(changeSubject(initial(),'existing'),'landscape')
 assert.match(message(plain),/существующем месте/)
 assert.match(message(plain),/благоустройство/)
})
test('Empty draft is useful and choice controls never address a real recipient',()=>{
 assert.match(message(initial()),/определить состав работ/)
 assert.doesNotMatch(message(initial()),/Одиночный/i)
 assert.equal(channels.length,3)
 for(const c of channels)assert.equal(c.destination,null)
})
