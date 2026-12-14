import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {topics,touristActivities,tourismTopic} from '../src/tourism.js';
import {filterActivities,safeSourceUrl,dedupeActivities} from '../src/catalog.js';
import {readRoute,routeHref,calendarCounts} from '../src/agenda-view.js';
import {compileAgenda} from '../src/daily.js';
import {activities} from '../src/data/activities.js';
import {localAgenda} from '../src/data/local-agenda.js';

test('Visitor links preserve topic and reject unknown filters',()=>{
 for (const topic of Object.keys(topics)){
  const url=routeHref({view:'turistas',topic});
  const route=readRoute(url.slice(1));
  assert.equal(route.topic,topic);
  assert.equal(route.view,'turistas');
 }
 assert.equal(readRoute('?vista=turistas&ruta=unknown').topic,'');
});
test('Visitor activities have trusted sources and never inflate daily counts',()=>{
 assert.equal(dedupeActivities(touristActivities).length,12);
 for (const item of touristActivities) assert.ok(item.titleEn && item.descriptionEn && safeSourceUrl(item.url));
 assert.equal(calendarCounts(touristActivities,'2026-12-13',new Date('2026-12-13T12:00Z'),'all').size,0);
});
test('All eight visitor groups have content beyond dated events',()=>{
 const regular=compileAgenda(JSON.parse(readFileSync(new URL('../src/data/cultura.json',import.meta.url))));
 const items=dedupeActivities([...regular,...touristActivities,...localAgenda,...activities]);
 const guides=filterActivities(items,{when:'explore'},'2026-12-14');
 for(const key of Object.keys(topics)) assert.ok(guides.some(x=>tourismTopic(x)===key),key);
});
