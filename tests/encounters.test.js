import test from 'node:test';
import assert from 'node:assert/strict';
import {collections} from '../src/encounters.js';
test('Separate adult singles events from activities and trips',()=>{
 const walk={title:'Caminata a la laguna',category:'travel'};
 const singles={title:'Speed dating',minAge:18};
 assert.deepEqual(collections([walk,singles,{title:'Speed dating'},{title:'Caminata infantil'},{title:'Taller de canto',maxAge:14}]),{travel:[walk],social:[walk],singles:[singles]});
});
test('A morning departure rolls forward in Lima time',()=>{
 const walk={title:'Caminata',category:'travel',dates:['2026-12-25','2026-12-26'],slots:{'2026-12-25':['03:50'],'2026-12-26':['03:50']}};
 assert.equal(collections([walk],'2026-12-25',new Date('2026-12-25T10:00:00-05:00')).travel[0].nextDay,'2026-12-26');
});

import {singlesRows} from '../src/encounters.js';
import {compileAgenda} from '../src/daily.js';
import {plans} from '../src/picks.js';
test('Adult age ranges and separate dated listings',()=>{
 const adult={title:'Citas rápidas de 35 a 45 años',minAge:35};
 assert.deepEqual(collections([adult,{...adult,title:'Citas rápidas 14 a 17 años'},{...adult,status:'pending'}]).singles,[adult]);
 const items=compileAgenda(singlesRows);
 const dates=(day,time)=>collections(plans(items,day),day,new Date(day+'T'+time+':00-05:00')).singles.map(x=>x.nextDay);
 assert.deepEqual(dates('2026-12-31','13:00'),['2027-02-13','2027-04-03']);
 assert.deepEqual(dates('2027-02-13','19:31'),['2027-04-03']);
 assert.deepEqual(dates('2027-04-04','10:00'),[]);
});

import {dinnerDates} from '../src/encounters.js';
test('Social dinners expire independently in Peru',()=>{
 assert.equal(dinnerDates(new Date('2026-12-31T14:00Z')).length,4);
 assert.equal(dinnerDates(new Date('2027-01-07T01:00Z'))[0].date,'2027-01-13');
 assert.deepEqual(dinnerDates(new Date('2027-01-28T01:00Z')),[]);
});
