import test from 'node:test';
import assert from 'node:assert/strict';
import {collections} from '../src/encounters.js';
test('Separate adult singles events from activities and trips',()=>{
 const walk={title:'Caminata a la laguna',category:'travel'};
 const singles={title:'Speed dating',minAge:18};
 assert.deepEqual(collections([walk,singles,{title:'Speed dating'},{title:'Caminata infantil'},{title:'Taller de canto',maxAge:14}]),{travel:[walk],social:[walk],singles:[singles]});
});
