import test from 'node:test';
import assert from 'node:assert/strict';
import {startingPrice, dateWindow, byPeriod, filterActivities} from '../src/catalog.js';
import {readRoute,routeHref,calendarCounts} from '../src/agenda-view.js';

const today='2026-12-15', clock=new Date(today+'T10:00:00-05:00');
const item={title:'Concierto',price:'Desde S/ 30.50',department:'Junín',organizer:'Asociación Musical',
  slots:{[today]:['09:00','11:00','12:00','18:00'],'2026-12-16':['11:00']}};
test('El precio inicial no convierte importes desconocidos en cero',()=>{
  assert.equal(startingPrice(item),30.5);
  assert.equal(startingPrice({price:'Gratis'}),0);
  assert.equal(startingPrice({price:'Por confirmar'}),Infinity);
  assert.equal(startingPrice({price:'S/ 1,250.50'}),1250.5);
});
test('Franjas sin funciones pasadas, con calendario y horarios coherentes',()=>{
  assert.deepEqual(byPeriod([item],'morning',clock)[0].slots[today],['11:00']);
  assert.deepEqual(byPeriod([item],'afternoon',clock)[0].slots[today],['12:00']);
  const night=byPeriod([{...item,sessions:Object.entries(item.slots).flatMap(([d,hs])=>hs.map(h=>d+'T'+h+':00-05:00'))}],'night',clock);
  assert.deepEqual(night[0].sessions,[today+'T18:00:00-05:00']);
  assert.deepEqual([...calendarCounts(night,today,clock,'month')],[[today,1]]);
  assert.equal(item.slots[today].length,4);
});
test('Búsqueda por organizador, departamento y presupuesto compartible',()=>{
  const route=readRoute('?region=Junín&hasta=50&orden=price&franja=night&q=asociacion&cuando=month');
  assert.deepEqual(readRoute(routeHref(route).slice(1)),route);
  const match=changes=>filterActivities(byPeriod([item],route.period,clock),{...route,...changes},today,clock).length;
  assert.equal(match({}),1);
  assert.equal(match({limit:'30'}),0);
  assert.equal(match({region:'Lima'}),0);
  assert.deepEqual(dateWindow('month',today),[today,'2026-12-31']);
});
