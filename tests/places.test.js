import test from 'node:test';
import assert from 'node:assert/strict';
import {provinces,limaDistricts} from '../src/places.js';
import {filterActivities} from '../src/catalog.js';
import {readRoute,routeHref} from '../src/agenda-view.js';
test('National divisions and Lima districts',()=>{
 assert.equal(Object.keys(provinces).length,25);
 assert.equal(new Set(Object.values(provinces).flat()).size,196);
 assert.equal(new Set(limaDistricts).size,43);
});
test('Province, region and district survive a shared URL and exclude other jurisdictions',()=>{
 const sample=[
 {city:'Pucallpa',district:'Callería'},
 {department:'Loreto',province:'Ucayali',district:'Contamana'},
 {city:'Lima',district:'Surco'},
 {department:'Lima',province:'Cañete',district:'Asia'}].map((x,i)=>({...x,id:String(i),title:'Plan',kind:'event',dates:['2027-01-01']}));
 for(const [region,province,district,id] of [['Ucayali','Coronel Portillo','','0'],['Loreto','Ucayali','','1'],['Lima','Lima','Santiago de Surco','2'],['Lima','Cañete','','3']]){
  const route=readRoute(routeHref({region,province,district}).slice(1));
  assert.equal(route.province,province);
  assert.deepEqual(filterActivities(sample,route,'2026-12-25').map(x=>x.id),[id]);
 }
});
