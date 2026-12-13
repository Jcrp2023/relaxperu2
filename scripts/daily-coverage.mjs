import {readFileSync} from 'node:fs';
import {compileAgenda,nextWeek} from '../src/daily.js';
import {calendarCounts} from '../src/agenda-view.js';
import {dedupeActivities,editorialStatus,filterActivities,limaDate} from '../src/catalog.js';
import {activities} from '../src/data/activities.js';
import {localAgenda} from '../src/data/local-agenda.js';
const read=name=>JSON.parse(readFileSync(new URL('../src/data/'+name+'.json',import.meta.url)));
const today=process.argv[2]||limaDate();
const start=new Date(today+'T00:00:00-05:00');
if(limaDate(start)!==today) throw Error('Use YYYY-MM-DD');
const items=dedupeActivities([...compileAgenda(read('agenda')),...localAgenda,...activities,...read('auto-activities'),...read('vaope-activities')]);
const events=filterActivities(items,{},today,start).filter(x=>x.kind==='event'&&editorialStatus(x)==='announced');
const local=events.filter(x=>['Lima','Callao'].includes(x.city));
const counts=calendarCounts(local,today,start,'all');
console.log('Eventos distintos con fecha anunciada, Lima y Callao:',local.length);
console.table(nextWeek(today).map(fecha=>{
 const total=counts.get(fecha)||0;
 return {fecha,total,faltan:Math.max(0,100-total)};
}));
