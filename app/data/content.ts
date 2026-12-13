/** All business facts live here. Example records are not operational data. */
export type Origin = 'verified' | 'illustrative'
export type Item = { id: string; label: string; origin: Origin }
export type Model = Item & { form: 'single' | 'double' | 'complex'; summary: string; clarify: string; description: string }
export type Service = Item & { task: string; question: string }
export type Phase = Item & { body: string }
export type Question = Item & { answer: string }
export type Estimate = Item & { lines: {id:string; label:string; amount:number}[]; exclusions:string; total:number }
export type Contact = Item & {kind:'address'|'phone'|'hours'; value:string}
export type Collection = {
  models:Model[]
  services:Service[]
  phases:Phase[]
  questions:Question[]
  estimates:Estimate[]
  contacts:Contact[]
}
export const empty:Collection={models:[],services:[],phases:[],questions:[],estimates:[],contacts:[]}

export const identity={
  name:'Тихая грань', type:'Гранитная мастерская', title:'Памятники',
  intro:'Изготовление и установка памятников из гранита.',
  description:'Сравните, что входит в комплект и какие работы стоит обсудить отдельно.',
  servicesTitle:'Что входит в работу', contactTitle:'Что вы хотите уточнить?',
  pitch:'Выберите способ связи и подготовьте текст для мастерской.',
  status:'Демонстрационная мастерская', origin:'illustrative' as Origin,
}
export const labels={
  request:'Собрать запрос', compare:'Сравнить виды', seeModels:'К вариантам', include:'В запрос',
  help:'Как составить запрос?', prices:'Пример сметы', pricing:'Уточнить цену', ask:'Задать вопрос',
  disclosure:'Пример для демонстрации. Данные не подтверждены мастерской.',
  gallery:'Эскизы для сравнения, не фотографии выполненных работ.',
  sampleCost:'Условные суммы для примера, не предложение мастерской.',
  draftNotice:'Это черновик. Сообщение не отправляется.',
  pricingText:'Уточните, пожалуйста, стоимость изделия, надписи, установки и дополнительных работ по отдельности.',
  demo:'Демо', example:'Пример',
}
export const navigation=[
  {id:'variants',label:'Варианты'},{id:'services',label:'Услуги'},{id:'cost',label:'Стоимость'},{id:'faq',label:'Вопросы'},
  {id:'workshop',label:'О мастерской'},{id:'contacts',label:'Контакты'},
] as const
/** The fixed choices are copy-only. A verified display contact never becomes a destination. */
export const channels=[
  {id:'telegram',label:'Telegram',destination:null},
  {id:'max',label:'MAX',destination:null},
  {id:'whatsapp',label:'WhatsApp',destination:null}
] as const
export type ChannelId = typeof channels[number]['id']
export const subjects={new:'Новый памятник',existing:'Работы на месте',unsure:'Пока не знаю'} as const
export const zones={base:'Основание',garden:'Цветник',fence:'Ограда',paving:'Покрытие'} as const
export const commands={keep:'Оставить',replace:'Заменить',ask:'Спросить'} as const
export const examples:Collection={
  models:[
    {id:'solo',form:'single',label:'Одиночный',origin:'illustrative',summary:'Стела на тумбе, одно поле для надписи.',clarify:'Нужен ли портрет, цветник или только надпись?',description:'Одиночный памятник с закруглённым верхом на тумбе'},
    {id:'pair',form:'double',label:'Двойной',origin:'illustrative',summary:'Две надписи на одной стеле.',clarify:'Обсудите, нужны ли отдельные портреты.',description:'Широкая стела для двух надписей'},
    {id:'ensemble',form:'complex',label:'Комплекс',origin:'illustrative',summary:'Стела, цветник и обрамление участка.',clarify:'Что уже есть на месте и что нужно сохранить?',description:'Памятник с низким цветником и окантовкой участка'},
  ],
  services:[
    {id:'carving',label:'Изготовление',origin:'illustrative',task:'Форма стелы, обработка краёв и тумба, на которой будет стоять камень.',question:'Какие размеры известны? Что должно поместиться на лицевой стороне?'},
    {id:'sets',label:'Комплексы',origin:'illustrative',task:'Как расположить стелу, цветник и обрамление на одном участке.',question:'Какие элементы уже установлены и какие хотите добавить?'},
    {id:'engraving',label:'Гравировка',origin:'illustrative',task:'Что разместить на камне: надпись, портрет или растительный рельеф.',question:'Сколько нужно полей? Для первого разговора не нужны имена и фотографии.'},
    {id:'fitting',label:'Установка',origin:'illustrative',task:'Что понадобится для монтажа памятника на новом или существующем месте.',question:'Есть ли основание? Его пригодность можно определить только после осмотра.'},
    {id:'landscape',label:'Благоустройство',origin:'illustrative',task:'Как оформить цветник, ограду и покрытие вокруг памятника.',question:'Что можно оставить, а что вы хотите заменить? Составьте список ниже.'}
  ],
  phases:[
    {id:'place',label:'Место и пожелания',body:'Опишите участок и то, что хотите на нём изменить.',origin:'illustrative'},
    {id:'sketch',label:'Эскиз и надпись',body:'Сверьте форму, расположение и текст надписи.',origin:'illustrative'},
    {id:'budget',label:'Состав и стоимость',body:'Попросите разделить стоимость изделия и работ на месте.',origin:'illustrative'},
    {id:'assembly',label:'Изготовление и монтаж',body:'Уточните порядок изготовления, доставки и установки.',origin:'illustrative'}
  ],
  estimates:[{id:'one-example',label:'Одиночный памятник',origin:'illustrative',
    lines:[{id:'stone',label:'Стела с тумбой',amount:50000},{id:'letters',label:'Одна надпись',amount:8000},{id:'installation',label:'Монтаж',amount:12000}],
    total:70000,exclusions:'Не включены доставка, подготовка основания и благоустройство.'}],
  questions:[
    {id:'dimensions',label:'Можно начать без размеров?',answer:'Да. Расскажите, нужен новый памятник или работы на существующем месте. Отдельно спросите, какие размеры понадобятся для сметы.',origin:'illustrative'},
    {id:'foundation',label:'Можно ли оставить старое основание?',answer:'Для ответа нужна оценка мастера на месте. Укажите в запросе, что хотите сохранить основание и просите его осмотреть.',origin:'illustrative'},
    {id:'inscription',label:'Нужен ли готовый текст надписи?',answer:'Для первого разговора достаточно числа надписей. Имена, даты и фотографии в черновик вносить не нужно.',origin:'illustrative'},
    {id:'date',label:'Когда возможна установка?',answer:'Дату согласуют отдельно с учётом состояния места и условий доступа. Черновик не бронирует время монтажа.',origin:'illustrative'},
  ],
  contacts:[]
}
export const limits={models:3,services:5,phases:4,estimates:1,questions:4,contacts:1} as const
export function complete<T extends Item>(known:T[],samples:T[],count:number): T[] {
  const unique=new Map(known.map(row=>[row.id,row]))
  for(const sample of samples){
    if(unique.size>=count) break
    if(!unique.has(sample.id)&&![...unique.values()].some(i=>i.label===sample.label)) unique.set(sample.id,sample)
  }
  return [...unique.values()]
}
export function normalize(c:Collection):Collection {
  return {
    models:complete(c.models,examples.models,limits.models),
    services:complete(c.services,examples.services,limits.services),
    phases:complete(c.phases,examples.phases,limits.phases),
    estimates:complete(c.estimates,examples.estimates,limits.estimates),
    questions:complete(c.questions,examples.questions,limits.questions),
    contacts:c.contacts.filter(x=>x.origin==='verified'&&x.value.trim()!==''),
  }
}
// A single immutable input, without a public switch, URLs or browser storage.
const business:Collection = empty
export const content=normalize(business)
export const illustrative=(all:Item[])=>all.some(rec=>rec.origin==='illustrative')
export const rubles=(price:number)=>new Intl.NumberFormat('ru-RU',{useGrouping:'always'}).format(price).replace(/\s/g,' ')+' ₽'

