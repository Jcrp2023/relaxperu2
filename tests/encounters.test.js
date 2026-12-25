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
