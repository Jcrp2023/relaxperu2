import {readRoute,routeHref} from './agenda-view.js';
export const sections={
  'turismo-peru':['Turismo en Perú','Rutas culturales, naturaleza, gastronomía y escapadas para descubrir el Perú.',{view:'turistas'}],
  'eventos-lima-hoy':['Eventos en Lima hoy','Horarios, lugares y fuentes de las actividades anunciadas para hoy en Lima.',{city:'Lima',when:'today'}],
  'eventos-gratis':['Eventos gratis','Ferias, exposiciones y actividades con entrada libre.',{free:'1'}],
  'conciertos-lima':['Conciertos en Lima','Encuentra conciertos, fechas y enlaces a las entradas.',{city:'Lima',agenda:'concerts'}],
  'planes-fin-de-semana':['Planes de fin de semana','Agenda de sábado y domingo para elegir dónde salir.',{when:'weekend'}],
  'actividades-con-ninos':['Actividades para niños','Planes con información de público infantil.',{agenda:'familyPlans'}],
  'deportes-lima':['Deportes en Lima','Partidos, carreras, escuelas y reservas de canchas.',{agenda:'sports'}],
  'turismo-lima':['Turismo en Lima','Paseos por Lima, visitas a museos y experiencias locales.',{view:'turistas',city:'Lima'}]
};
export function fromLocation({pathname,search}){
  const name=pathname.replace(/^\/|\/$/g,'').replace(/\.html$/,'');
  const route=readRoute(search);
  return sections[name]?{...route,...sections[name][2]}:route;
}
export function eventHref(item){
  return item?.kind==='event' && item.slots && /^[a-z0-9-]{1,220}$/.test(item.id)
    ? '/evento/'+item.id+'.html' : routeHref({plan:item.id});
}
