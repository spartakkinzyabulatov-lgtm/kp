(function(){
const phone = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>';
const crmI = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16"/></svg>';
const call = (t,s='') => `<div class="node call">${phone}${t}${s?`<small>${s}</small>`:''}</div>`;
const crm  = (t,s='') => `<div class="node crm">${crmI}${t}${s?`<small>${s}</small>`:''}</div>`;
const resp = (t,s='') => `<div class="node resp">${t}${s?`<small>${s}</small>`:''}</div>`;
const decision = t => `<div class="node decision">${t}</div>`;
const arrow = (l='',c='') => `<div class="arrow ${c}">${l?`<span class="lbl">${l}</span>`:''}</div>`;
const Q = '<span class="q">уточнить</span>';
function queue(names, cap, loop){
  let h=''; names.forEach((n,i)=>{ h+=`<div class="mgr"><div class="chip ${i===0?'first':''}">${n}</div></div>`; if(i<names.length-1) h+=`<div class="hop"><span class="t">20 сек</span><span class="a"></span></div>`;});
  return `<div class="box"><div class="cap">${cap}</div><div class="queue">${h}</div><div class="loop">${loop}</div></div>`;
}
function group(names, cap, note){
  return `<div class="box"><div class="cap">${cap}</div><div class="group">${names.map(n=>`<div class="mgr"><div class="chip">${n}</div><span class="ring">звонит</span></div>`).join('')}</div><div class="loop">${note}</div></div>`;
}
function outs(list){
  return `<div class="split-stem"></div><div class="branches c${list.length}">${list.map(o=>`<div class="out ${o.k}"><div class="h">${o.h}</div>${(o.o||[]).map(x=>`<div class="o">${x}</div>`).join('')}${o.task?`<span class="task">${o.task}</span>`:''}</div>`).join('')}</div>`;
}
const respThenQueue = (who) =>
  resp(who,'звонит 20 секунд') + arrow('не взял трубку','red') +
  queue(['Менеджер А','Менеджер Б','Менеджер В'],'Остальные менеджеры по очереди '+Q,'по 20 секунд, <b>по кругу</b>, пока не ответят или клиент не положит') +
  outs([
    {k:'red', h:'Никто не ответил', o:['Ответственный прежний'], task:'Ответственному: «Пропущенный звонок — перезвонить»'},
    {k:'amber', h:'Ответил другой менеджер', o:['Ответственный <b>не меняется</b>','Ответивший <b>обязательно пишет примечание</b> в сделке: о чём был разговор'], task:'Ответственному автозадача: «Звонок ушёл коллеге — открыть сделку, прочитать примечание, перезвонить»'},
    {k:'green', h:'Ответил сам ответственный', o:['Работает как обычно'], task:'По желанию: «Записать результат разговора»'},
  ]);

const cards = [
 { code:'А · НОВЫЙ КЛИЕНТ', title:'Звонок на всех свободных менеджеров. Клиент — того, кто взял трубку', tags:['change'],
   desc:'Номера нет в amoCRM. Клиент не ждёт, пока звонок переберёт всех по очереди: звонит сразу у всех, кто сейчас не на линии.',
   flow: call('Звонит новый клиент') + arrow() + crm('Создаются контакт и сделка','воронка «Первичные продажи»') + arrow() +
     group(['Менеджер А','Менеджер Б','Менеджер В','Менеджер Г'],'Все свободные менеджеры','Звонит у всех одновременно, кроме тех, кто сейчас разговаривает') +
     outs([
       {k:'red', h:'Никто не ответил', o:['Ответственный — менеджер по умолчанию: Рената? '+Q], task:'Задача: «Пропущенный звонок — перезвонить»'},
       {k:'green', h:'Кто-то взял трубку', o:['Ответственный по контакту и сделке — тот, кто взял'], task:'По желанию: «Записать результат разговора»'},
     ])},
 { code:'Б · ЕСТЬ ОТКРЫТАЯ СДЕЛКА', title:'Сначала своему менеджеру, потом по очереди. Ответственный не меняется', tags:['keep'], wide:true,
   desc:'Клиент уже в работе: сделка в любом этапе воронки, кроме «Успешно» и «Закрыто и не реализовано». Клиент остаётся за своим менеджером.',
   flow: call('Звонит клиент с открытой сделкой') + arrow() + respThenQueue('Ответственный по сделке') },
 { code:'В · КЛИЕНТ ЕСТЬ, ОТКРЫТОЙ СДЕЛКИ НЕТ', title:'Новая сделка в повторных, дальше — как в схеме Б', tags:['keep','newdeal'], wide:true,
   desc:'Клиент покупал раньше, сейчас по нему ничего не ведётся. Продажи у вас личные, поэтому он возвращается к своему менеджеру.',
   flow: call('Звонит знакомый клиент') + arrow() + crm('Создаётся новая сделка','воронка «Повторные продажи» · ответственный — ответственный по контакту') + arrow() + respThenQueue('Ответственный по контакту') },
 { code:'Г · НЕ-ПРОДАЖНЫЕ КОНТАКТЫ', title:'Поставщики, бухгалтерия, партнёры: сделки не создаются', tags:['keep'],
   desc:'В карточке контакта стоит флаг «Не создавать сделки». Звонок проходит и записывается, но воронка не засоряется. Отмечаем по вашему списку.',
   flow: call('Звонит контакт из базы') + arrow() + decision('В контакте стоит флаг<br>«Не создавать сделки»?') +
     outs([
       {k:'violet', h:'Да', o:['Звонок — ответственному по контакту, дальше по очереди, как в Б '+Q,'<b>Сделка не создаётся</b>']},
       {k:'green', h:'Нет', o:['Работает схема Б или В']},
     ])},
 { code:'Д · НЕРАБОЧЕЕ ВРЕМЯ', title:'До 8:30, после 17:30 и в выходные', tags:[], wide:true,
   desc:'Короткое голосовое сообщение приятным голосом. Звонок фиксируется в amoCRM, утром по нему перезванивают.',
   flow: call('Звонок в нерабочее время') + arrow() +
     `<div class="node resp">Голосовое сообщение<small>«Здравствуйте! Вы позвонили в МеталлСервис. Мы работаем с 8:30 до 17:30. Обязательно перезвоним вам в рабочее время.» · пример текста</small></div>` +
     outs([
       {k:'violet', h:'Клиент есть в базе', task:'Ответственному на утро: «Пропущенный в нерабочее время — перезвонить» '+Q},
       {k:'amber', h:'Новый клиент', o:['Контакт и сделка создаются, ответственный — менеджер по умолчанию '+Q], task:'Задача на утро: «Перезвонить»'},
     ])},
];
const order=[0,3,1,2,4]; const cardsO=order.map(i=>cards[i]);
const tagTxt = {keep:'Ответственный не меняется', change:'Ответственный — кто взял трубку', newdeal:'Новая сделка'};
document.getElementById('tel-app').innerHTML = `<div class="grid">${cardsO.map(c=>`
 <article class="card ${c.wide?'wide':''}"><div class="code">СХЕМА ${c.code}</div><h3>${c.title}</h3>
 <div>${c.tags.map(t=>`<span class="tag ${t}">${tagTxt[t]}</span>`).join('')}</div>
 <p class="desc">${c.desc}</p><div class="flow">${c.flow}</div></article>`).join('')}</div>`;
})();
