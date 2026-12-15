import { MACRO_NODE_BY_CATEGORY, dayOffset, safeSourceUrl } from './catalog.js';

const groups = {Recorrido:'trips',Cine:'art',Arte:'art',Concierto:'concerts', Teatro:'theater', Feria:'fairs', Familia:'familyPlans', Exposición:'art', Museos:'art','Aire libre':'outdoors'};
const slug = s => s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-');
export function compileAgenda(rows) {
  const byId=new Map();
  for (const row of rows) {
    if (!safeSourceUrl(row.url)) throw Error('Fuente sin validar: '+row.url);
    const {title,venue,district,price,url,time,days,date,reviewedAt}=row;
    const id=slug([title,venue,days?'visita':date.slice(0,4)].join('-'));
    const agendaCategory=groups[row.category] || 'other';
    const category=row.interest || (/k[ -]?pop|joestar/i.test(title)?'wellness':agendaCategory==='concerts'?'shows':agendaCategory==='outdoors'?'travel':'culture');
    const tags=[district.replaceAll(' ',''),row.category,...(row.tags||[])];
    if(district==="San Juan de Lurigancho") tags.push("SJL");
    if(price==='Gratis')tags.push('Gratis');
    if(/k[ -]?pop/i.test(title))tags.push('KPop');
    const item=byId.get(id)||{id,title,venue,department:row.department,province:row.province,organizer:row.organizer,district,price,url,reviewedAt,agendaCategory,category,tags,
      macroNode:MACRO_NODE_BY_CATEGORY[category],city:row.city || (/Callao|La Punta|Bellavista|Ventanilla/.test(district)?'Callao':'Lima'),
      source:new URL(url).hostname.replace(/^www\./,''),kind:days?'experience':'event',
      imageUrl:row.imageUrl,ticketUrl:row.ticketUrl,description:venue,descriptionEn:venue, ageNote:row.ageNote, minAge:row.minAge,kids:row.kids,maxAge:row.maxAge,
      ...(days?{days,scheduleNote:time}:{slots:{},sales:{}})};
    if (!days) {
      if(time && row.sale && safeSourceUrl(row.sale))item.sales[date+'T'+time+':00-05:00']=row.sale;
      const times=item.slots[date]??=[];
      if(time&&!times.includes(time))times.push(time);
      times.sort();
    }
    byId.set(id,item);
  }
  return [...byId.values()].map(item=>{
    if(item.days)return item;
    const dates=Object.keys(item.slots).sort();
    if(['theater','concerts','familyPlans'].includes(item.agendaCategory)&&dates.every(d=>item.slots[d].length))
      item.sessions=dates.flatMap(d=>item.slots[d].map(t=>d+'T'+t+':00-05:00'));
    else item.dates=dates;
    return item;
  });
}
export function openUsually(item,date){
  if (!item.days?.includes(new Date(date+'T12:00Z').getUTCDay())) return false;
  return !['12-24','12-25','12-31','01-01'].includes(date.slice(5));
}
export const nextWeek=today=>Array.from({length:7},(_,i)=>dayOffset(today,i));
