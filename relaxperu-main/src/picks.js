import {editorialStatus} from './catalog.js';
export function plans(items,today){
 return items.filter(i=>i.kind==='event' && i.slots && /^[a-z0-9-]{1,220}$/.test(i.id) && !['cancelled','sold-out'].includes(editorialStatus(i)))
 .map(i=>({...i,nextDay:Object.keys(i.slots).filter(d=>d>=today).sort()[0]}))
 .filter(i=>i.nextDay).sort((a,b)=>a.nextDay.localeCompare(b.nextDay));
}
export function similar(list,item){
 const score=i=>8*Number(i.city===item.city)+4*Number(i.district===item.district)+2*Number(i.agendaCategory===item.agendaCategory);
 return list.filter(i=>i.id!==item.id && i.title!==item.title && (i.city===item.city || i.agendaCategory===item.agendaCategory))
 .sort((a,b)=>score(b)-score(a)).slice(0,3);
}
export const seasons=[
 ['navidad-2026','Navidad 2026 en Perú','2026-12-21','2026-12-31',/navidad|navide|villancico|cascanueces|christmas/i],
 ['ano-nuevo-2027','Año Nuevo 2027 en Perú','2026-12-30','2027-01-01',/año nuevo|fi[nm] de año|última noche del año|new year|réveillon|2027/i],
 ['verano-2027','Verano 2027 en Perú','2027-01-01','2027-03-20',/./]
];
export function seasonal(list,today){
 return seasons.map(([slug,title,start,end,re])=>({slug,title,items:list.filter(i=>re.test(i.title)).map(i=>({...i,nextDay:Object.keys(i.slots).filter(d=>d>=today&&d>=start&&d<=end).sort()[0]})).filter(i=>i.nextDay).sort((a,b)=>a.nextDay.localeCompare(b.nextDay))})).filter(g=>g.items.length);
}
