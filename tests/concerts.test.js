import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {compileAgenda} from '../src/daily.js';
import {filterActivities,safeSourceUrl} from '../src/catalog.js';
import {readRoute} from '../src/agenda-view.js';

const concerts=compileAgenda(JSON.parse(readFileSync('src/data/agenda.json','utf8')));
const select=query=>filterActivities(concerts,readRoute('?categoria=concerts&'+query),'2026-12-31',new Date('2026-12-31T18:00Z'));
test('San Miguel lists Costa 21 and Arena 1 in Lima',()=>{
 const items=select('region=Lima&provincia=Lima&distrito=San+Miguel');
 assert.ok(items.some(i=>i.title==='Pitbull'));
 assert.ok(items.some(i=>i.title==='Placebo'));
 assert.ok(items.every(i=>i.district==='San Miguel'));
 assert.ok(select('distrito=San+Miguel&q=Costa21').some(i=>i.title==='Caifanes'));
 assert.ok(select('distrito=San+Miguel&q=Arena1').some(i=>i.title==='Luis Fonsi'));
 assert.equal(select('distrito=San+Miguel&fecha=2027-03-05')[0].title,'Ha*Ash');
});
test('Ticket providers and official sources are searchable independently',()=>{
 assert.ok(concerts.filter(i=>i.district==='San Miguel'&&i.sessions?.some(s=>s.startsWith('2027'))).every(i=>safeSourceUrl(i.ticketUrl||i.url)));
 assert.ok(select('q=joinnus').some(i=>i.title.startsWith('Aleks')));
 assert.ok(select('q=teleticket').some(i=>i.title==='Pitbull'));
 const multi={...concerts.find(i=>i.title==='Pitbull'),source:'venue.pe',ticketUrl:undefined,sales:{session:'https://www.joinnus.com/'}};
 assert.equal(filterActivities([multi],{search:'joinnus'},'2026-12-31').length,1);
});
