import {upcomingDays,editorialStatus} from "./catalog.js";
// Editorial suggestions only. Never infer relationship status or admission.
export function collections(live,today,now) {
  const travel=[], social=[], singles=[];
  for(const source of live){
    const item=today?{...source,nextDay:upcomingDays(source,today,now).sort().find(day=>day!==today || !source.slots[day]?.length || source.slots[day].some(time=>Date.parse(day+"T"+time+":00-05:00")>now.getTime()))}:source;
    if(today&&!item.nextDay) continue;
    const t=item.title;
    if(item.title==="Tour Monumental 2026") continue;
    if(item.category==='travel'||item.agendaCategory==='trips') travel.push(item);
    if(editorialStatus(item)==='pending') continue;
    if(item.kids===true || item.maxAge<18 || /infantil|para niños|escolar|adolescentes|juvenil|familia/i.test(t)) continue;
    const range=t.match(/\b(\d{1,2})\s*(?:a|al|[-–])\s*\d{1,2}\s*años/i);
    if(range && Number(range[1])<18) continue;
    if(item.minAge>=18 && /\bspeed[ -]?dating\b|\bcitas rápidas\b|\b(?:para|de) solter[oa]s\b/i.test(t)) singles.push(item);
    else if(/arte para adultos|caminata|trekking|club de lectura|intercambio de idiomas|taller de canto|clase de (salsa|bachata)/i.test(t)) social.push(item);
  }
  if(today) for(const group of [travel,social,singles]) group.sort((a,b)=>a.nextDay.localeCompare(b.nextDay));
  return {travel,social,singles};
}

export const singlesRows = [
  ['2027-02-13','13 de febrero','55'],
  ['2027-04-03','3 de abril','56']
].map(([date,label,code])=>({
  title:'Citas rápidas para solteros · '+label, date, time:'19:30',
  venue:'Hotel Sol de Oro', district:'Miraflores', city:'Lima', department:'Lima', province:'Lima',
  category:'Encuentros', organizer:'Citas Rápidas', price:'S/ 179 (preventa)',
  reviewedAt:'2026-12-31', minAge:32, maxAge:52, kids:false,
  ageNote:'Mujeres de 35 a 45 años y hombres de 39 a 49 años. El organizador admite hasta 3 años de diferencia y solicita DNI y acreditación profesional o empresarial. Horario de 19:30 a 21:00.',
  url:'https://www.citasrapidas.pe/events/citas-rapidas-presenciales-mujeres-35-45-hombres-39-49-'+code
}));

export const openPlans = [
  ['Cena en grupo con Timeleft','Group dinner with Timeleft','https://timeleft.com/es/lima/'],
  ['Intercambio de idiomas y baile con Gringo Tuesdays','Language exchange and dancing with Gringo Tuesdays','https://www.gringotuesdays.co/lima']
];
