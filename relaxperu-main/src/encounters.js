import {upcomingDays} from "./catalog.js";
// Editorial suggestions only. Never infer relationship status or admission.
export function collections(live,today,now) {
  const travel=[], social=[], singles=[];
  for(const source of live){
    const item=today?{...source,nextDay:upcomingDays(source,today,now).sort()[0]}:source;
    if(today&&!item.nextDay) continue;
    const t=item.title;
    if(item.title==="Tour Monumental 2026") continue;
    if(item.category==='travel'||item.agendaCategory==='trips') travel.push(item);
    if(item.kids===true || item.maxAge<18 || /infantil|para niños|escolar|adolescentes|juvenil|familia|\d+ a \d+ años/i.test(t)) continue;
    if(item.minAge>=18 && /\bspeed dating\b|\bpara solter[oa]s\b/i.test(t)) singles.push(item);
    else if(/arte para adultos|caminata|trekking|club de lectura|intercambio de idiomas|taller de canto|clase de (salsa|bachata)/i.test(t)) social.push(item);
  }
  if(today) for(const group of [travel,social,singles]) group.sort((a,b)=>a.nextDay.localeCompare(b.nextDay));
  return {travel,social,singles};
}
