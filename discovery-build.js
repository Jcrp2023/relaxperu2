import {outings} from './src/outings.js';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {sections,eventHref} from './src/discovery.js';
import {compileAgenda} from './src/daily.js';
import {filterActivities,limaDate,dedupeActivities,safeSourceUrl} from './src/catalog.js';
import {tourismTopic,touristActivities} from './src/tourism.js';
import {localAgenda} from './src/data/local-agenda.js';
import {activities} from './src/data/activities.js';

const site='https://www.relaxperu.com';
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const data=name=>JSON.parse(readFileSync('src/data/'+name+'.json','utf8'));
import {plans,similar,seasonal} from './src/picks.js';
export function discoveryPages(dir){
 const home=readFileSync(join(dir,'index.html'),'utf8');
 const template=(title,desc,path,html,structured,react=false)=>{
   const meta='<link rel="canonical" href="'+site+path+'"><meta property="og:url" content="'+site+path+'"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(desc)+'">';
   const json=structured?'<script type="application/ld+json">'+JSON.stringify(structured).replaceAll('<','\\u003c')+'</script>':'';
   let page=home.replace(/<title>.*?<\/title>/,()=>'<title>'+esc(title)+' | RelaxPerú</title>').replace(/<meta name="description"[^>]+>/,()=>'<meta name="description" content="'+esc(desc)+'">'+meta+json);
   if(!react)page=page.replace(/<script type="module"[^>]*><\/script>/g,'').replace(/<link rel="(?:modulepreload|stylesheet)"[^>]*>/g,'');
   return page.replace('</head>','<link rel="stylesheet" href="/legal.css" id="rp-intro"></head>').replace('<div id="root"></div>',()=>'<div id="root"><header><a href="/">✳ relaxperú.</a> · <a href="/turismo-peru.html">Turismo</a></header><main><article><h1>'+esc(title)+'</h1>'+html+'</article></main></div>');
 };
 const today=limaDate(), now=new Date(today+'T00:00:00-05:00');
 const items=dedupeActivities([...compileAgenda([...data('agenda'),...data('cultura')]),...outings,...touristActivities,...localAgenda,...activities,...data('auto-activities'),...data('vaope-activities')]);
 const live=plans(items,today);
 const cards=list=>'<ul class="picks">'+list.map(i=>'<li><a href="'+eventHref(i)+'"><strong>'+esc(i.title)+'</strong><br>'+esc([i.nextDay.split('-').reverse().join('/'),i.district,i.city,i.price].filter(Boolean).join(' · '))+'</a></li>').join('')+'</ul>';
 const urls=['/','/contacto.html','/publicidad.html'];
 const publish=(path,html,index=true)=>{writeFileSync(join(dir,path),html);if(index)urls.push(path)};
 mkdirSync(join(dir,'evento'),{recursive:true});
 for(const {slug,title,items:selection} of seasonal(live,today)){
   const path='/'+slug+'.html';
   const desc='Agenda de '+title+' con fechas, distritos, precios y enlaces a las fuentes originales.';
   const groups=new Map();
   for(const i of selection){const city=i.city||'Otros destinos';if(!groups.has(city))groups.set(city,[]);groups.get(city).push(i)}
   const content='<p>'+esc(desc)+'</p>'+Array.from(groups,([city,list])=>'<h2>'+esc(city)+'</h2>'+cards(list)).join('')+'<p><a href="/">Ver toda la agenda →</a></p>';
   publish(path,template(title,desc,path,content,null));
 }
 for(const item of items){
   const path=eventHref(item);
   if(!path.startsWith('/evento/'))continue;
   const days=Object.keys(item.slots).sort(), active=days.some(d=>d>=today);
   const desc=[item.venue,item.district,item.city,item.price].filter(Boolean).join(' · ');
   const lines=days.filter(d=>!active||d>=today).map(d=>'<li>'+d.split('-').reverse().join('/')+' · '+esc(item.slots[d].join(' / ')||'Hora por confirmar')+'</li>').join('');
   const schema=days.filter(d=>d>=today).flatMap(d=>(item.slots[d].length?item.slots[d]:['']).map(h=>({'@context':'https://schema.org','@type':'Event',name:item.title,url:site+path,startDate:h?d+'T'+h+':00-05:00':d,location:{'@type':'Place',name:item.venue,address:{'@type':'PostalAddress',addressLocality:item.district,addressRegion:item.city,addressCountry:'PE'}}})));
   const back='/?plan='+encodeURIComponent(item.id);
   const html='<p>'+esc(desc)+'</p><h2>Fechas y horarios de Perú</h2><ul>'+lines+'</ul><p>Confirma la disponibilidad antes de salir.</p><p><a href="'+back+'">Ver ficha, guardar o consultar entradas →</a></p>'+(safeSourceUrl(item.url)?'<p><a href="'+esc(item.url)+'">Consultar fuente original</a></p>':'')+'<p><a href="https://wa.me/?text='+encodeURIComponent(item.title+' '+site+path)+'">Compartir por WhatsApp</a></p><p><a href="/contacto.html?tipo=eventos">Publica tu evento</a></p>';
   const more=similar(live,item);
   const extra=(more.length?'<h2>También te puede interesar</h2>'+cards(more):'')+'<p><a href="/">Explorar todos los planes →</a></p>';
   const tracking=active?'<script defer src="/views.js" data-event="'+item.id+'"></script>':'';
   const intro=active?'':'<p class="notice">Este evento terminó. Consulta los próximos planes al final de la ficha.</p>';
   publish(path,template(item.title,desc,path,intro+html+extra+tracking,active?schema:null),active);
 }
 for(const [key,[title,description,filters]] of Object.entries(sections)){
   const list=filterActivities(filters.view?items.filter(tourismTopic):items,filters,today,now);
   const path='/'+key+'.html';
   const html='<p>'+esc(description)+'</p><ul>'+list.map(i=>'<li><a href="'+esc(eventHref(i))+'">'+esc(i.title)+'</a> · '+esc(i.district)+'</li>').join('')+'</ul>';
   const page=template(title,description,path,html,null,true).replace('<link rel="stylesheet" href="/legal.css" id="rp-intro">','');
   publish(path,page,list.length>0);
 }
 writeFileSync(join(dir,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(path=>'<url><loc>'+site+esc(path)+'</loc></url>').join('')+'</urlset>');
}
