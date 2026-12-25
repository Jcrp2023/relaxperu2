import React from 'react';
import {provinces,limaDistricts} from './places.js';

export default function PlaceSearch({route,patch,es,districts}){
  const {region,province,district}=route;
  const choose=(region='',province='')=>patch({region,province,city:'all',district:''});
  const areas=Object.keys(provinces);
  const local=province==='Lima'?limaDistricts:districts;
  return <section className="place-search" aria-label={es?'Buscar por ubicación':'Search by location'}>
    <div><strong>{es?'¿Dónde buscas planes?':'Where are you going?'}</strong>
      <button type="button" aria-pressed={!region&&!province&&!district&&route.city==='all'} onClick={()=>choose()}>{es?'Todo el Perú':'All Peru'}</button>
      <button type="button" aria-pressed={province==='Lima'} onClick={()=>choose('Lima','Lima')}>{es?'Lima por distrito':'Lima by district'}</button>
      <button type="button" aria-pressed={province==='Coronel Portillo'} onClick={()=>choose('Ucayali','Coronel Portillo')}>Pucallpa</button>
    </div>
    <label>{es?'Departamento':'Region'}<select value={region} onChange={e=>choose(e.target.value)}>
      <option value="">{es?'Todos':'All'}</option>{areas.map(d=><option key={d}>{d}</option>)}
    </select></label>
    <label>{es?'Provincia':'Province'}<select value={province} onChange={e=>{
      const value=e.target.value;
      choose(value?areas.find(d=>provinces[d].includes(value)):region,value);
    }}>
      <option value="">{es?'Todas':'All'}</option>
      {areas.filter(d=>!region||region===d).map(d=><optgroup key={d} label={d}>{provinces[d].map(p=><option value={p} key={p}>{p==='Coronel Portillo'?'Coronel Portillo · Pucallpa':p}</option>)}</optgroup>)}
    </select></label>
    <label>{es?'Distrito':'District'}<select value={district} onChange={e=>patch({district:e.target.value})}>
      <option value="">{es?'Todos':'All'}</option>
      {[...new Set([...local,district].filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es')).map(d=><option key={d}>{d}</option>)}
    </select></label>
  </section>
}
