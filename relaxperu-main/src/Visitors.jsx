import React from 'react';
import {topics,tourismTopic} from './tourism';
import {routeDefaults,routeHref} from './agenda-view';
import './visitors.css';

const tiles={barrios:8,arqueologia:0,museos:7,sabores:1,naturaleza:2,aventura:3,noche:4,escapadas:5};
function Tile({number}){
  // Crop one of nine scenes from a single responsive image.
  return <span className="scene" aria-hidden="true"><span style={{backgroundPosition:
    [1,50,99][number%3]+'% '+[1,50,99][Math.floor(number/3)]+'%'}}/></span>;
}
export function VisitorArt({item}){
  const topic=tourismTopic(item);
  if(item.id==='turismo-palomino')return <Tile number={6}/>;
  if(topic==='barrios' && !/barranco|puente/i.test(item.title))return <img alt="" loading="lazy" src="/photos/6.webp"/>;
  if(topic==='museos' && /arte|mac |mali/i.test(item.title))return <img alt="" loading="lazy" src="/photos/3.webp"/>;
  if(topic==='escapadas' && item.city!=='Cusco')return <img alt="" loading="lazy" src="/illustrations/travel.webp"/>;
  return <Tile number={tiles[topic]}/>;
}

export default function Visitors({route,patch,link,items,es,t}){
  const base={...routeDefaults,view:'turistas'};
  const options=field=>[...new Set(items.map(item=>item[field]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es'));
  const districts=items.filter(item=>route.city==='all'||item.city===route.city);
  const reset=event=>link(event,base);
  return <>
    <div className="voyage">
      <div className="voyage-copy">
        <strong>✳ &nbsp; {es?'GUÍA DE VIAJE':'TRAVEL GUIDE'}</strong>
        <h1>{es?'Descubre el Perú':'Explore Peru'} <em>{es?'a tu ritmo.':'your way.'}</em></h1>
        <p>{es?'Del malecón de Lima a los Andes. Elige un destino y encuentra tu próximo paseo.':'From Lima’s cliffs to the Andes. Pick a destination and find your next outing.'}</p>
      </div>
      <span className="image-caption">{t.illustrative}</span>
    </div>
    <div className="trip-search" role="search">
      <label>{t.search}<input type="search" placeholder={es?'Ceviche, museo, Barranco…':'Ceviche, museum, Barranco…'} value={route.search} maxLength={160} onChange={e=>patch({search:e.target.value},true)}/></label>
      <label>{es?'Destino':'Destination'}<select value={route.city} onChange={e=>patch({city:e.target.value,district:''})}>
        <option value="all">{es?'Todo el Perú':'All Peru'}</option>{options('city').map(x=><option key={x}>{x}</option>)}</select></label>
      <label>{es?'Distrito':'District'}<select value={route.district} onChange={e=>patch({district:e.target.value})}><option value="">{t.all}</option>
        {[...new Set(districts.map(item=>item.district).filter(Boolean))].sort().map(x=><option key={x}>{x}</option>)}</select></label>
      <label>{es?'Precio':'Price'}<select value={route.free} onChange={e=>patch({free:e.target.value})}><option value="">{t.all}</option><option value="1">{es?'Gratis':'Free'}</option></select></label>
      <a href={routeHref(base)} onClick={reset}>{es?'Limpiar':'Reset'} ×</a>
    </div>
    <div className="trip-heading"><h2>{es?'¿Qué te gustaría hacer?':'What would you like to do?'}</h2>
    <a href={routeHref(base)} onClick={reset}>{es?'Ver todo':'See all'} ({items.length})</a></div>
    <nav className="trip-tiles" aria-label={t.tourists}>
      {Object.entries(topics).map(([key,labels])=>{
        const active=key===route.topic;
        const next={...route,topic:active?'':key};
        return <a key={key} aria-current={active?'true':undefined} href={routeHref(next)} onClick={event=>link(event,next)}>
          <Tile number={tiles[key]}/><b>{labels[es?0:1]}</b>
        </a>
      })}
    </nav>
    <div className="trip-note">{es?'Imágenes ilustrativas. Confirma horarios, precios y cupos con el operador.':'Illustrative images. Confirm hours, prices and availability with the operator.'}</div>
    <a className="text-button" href="/contacto.html?tipo=turismo">{es?"¿Organizas tours? Propón tu experiencia":"Tour operator? Submit an experience"} ↗</a>
  </>;
}
