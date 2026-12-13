import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {compileAgenda,openUsually} from '../src/daily.js';
import {dedupeActivities,filterActivities,safeSourceUrl,safePosterUrl} from '../src/catalog.js';
import {calendarCounts} from '../src/agenda-view.js';
const read=name=>JSON.parse(readFileSync('src/data/'+name+'.json'));
const rows=read('agenda'), places=read('cultura');
test('Editorial data contains valid dates, times, sources and unique slots',()=>{
 const seen=new Set();
 for(const row of rows){
   assert.equal(new Date(row.date).toISOString().slice(0,10),row.date);
   assert.match(row.time,/^$|^([01]\d|2[0-3]):[0-5]\d$/);
   const id=[row.title,row.venue,row.date,row.time].join('/');
   assert(!seen.has(id),id);seen.add(id);
 }
 const entries=compileAgenda([...rows,...places]);
 assert.equal(dedupeActivities(entries).length,entries.length);
});
const sample={title:'Uno',category:'Teatro',venue:'Sala',district:'San Miguel',price:'Gratis',date:'2026-12-19',time:'11:00',url:'https://enlima.pe/'};
test('Same listing URL, two titles, three performances, two events',()=>{
 const events=dedupeActivities(compileAgenda([sample,{...sample,time:'19:00'},{...sample,title:'Dos'}]));
 assert.equal(calendarCounts(events,sample.date).get(sample.date),2);
 assert.equal(filterActivities(events,{search:'#SanMiguel',free:'1',district:'San Miguel'},sample.date).length,2);
 assert.equal(filterActivities(events,{},sample.date,new Date('2026-12-19T12:00-05:00')).length,1);
});
test('Regular visits never increase dated totals',()=>{
 const items=compileAgenda(places);
 assert.equal(calendarCounts(items,'2026-12-13').size,0);
 assert(!items.some(item=>openUsually(item,'2026-12-25')));
});
test('Ticket links follow the selected session and stay on approved domains',()=>{
 const entries=compileAgenda(rows);
 for(const item of entries){
   for(const [slot,url] of Object.entries(item.sales)){
     assert(item.slots[slot.slice(0,10)].includes(slot.slice(11,16)));
     assert(safeSourceUrl(url));
   }
   if(item.ticketUrl)assert(safeSourceUrl(item.ticketUrl));
   if(item.imageUrl)assert(safePosterUrl(item.imageUrl));
 }
 const sampleRows=['14:00','19:00'].map(time=>({...sample,time,sale:'https://www.teleticket.com.pe/event/'+time}));
 const [event]=compileAgenda(sampleRows);
 assert.deepEqual(event.sessions.map(x=>event.sales[x]),sampleRows.map(x=>x.sale));
});
test('Choosing a day counts titles once even when a show has already started',()=>{
 const events=compileAgenda([sample,{...sample,title:'Dos',time:'19:00'}]);
 const day=sample.date;
 assert.equal(calendarCounts(events,day,new Date(day+'T00:00-05:00')).get(day),2);
 assert.equal(calendarCounts(events,day,new Date(day+'T15:00-05:00')).get(day),1);
});
