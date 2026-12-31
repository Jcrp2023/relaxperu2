import {collections,singlesRows,openPlans,singlesContacts,dinnerDates} from './src/encounters.js';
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
 const items=dedupeActivities([...compileAgenda([...data('agenda'),...data('cultura'),...singlesRows,...data('concerts')]),...outings,...touristActivities,...localAgenda,...activities,...data('auto-activities'),...data('vaope-activities')]);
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
   const schema=days.filter(d=>d>=today).flatMap(d=>(item.slots[d].length?item.slots[d]:['']).map(h=>({'@context':'https://schema.org','@type':'Event',name:item.title,url:site+path,startDate:h?d+'T'+h+':00-05:00':d,location:{'@type':'Place',name:item.venue,address:{'@type':'PostalAddress',addressLocality:item.district,addressRegion:item.department||undefined,addressCountry:'PE'}}})));
   const back='/?plan='+encodeURIComponent(item.id);
   const html='<p>'+esc(desc)+'</p>'+(item.ageNote?'<p>'+esc(item.ageNote)+'</p>':'')+'<h2>Fechas y horarios de Perú</h2><ul>'+lines+'</ul><p>Confirma la disponibilidad antes de salir.</p><p><a href="'+back+'">Ver ficha, guardar o consultar entradas →</a></p>'+(safeSourceUrl(item.url)?'<p><a href="'+esc(item.url)+'">Consultar fuente original</a></p>':'')+'<p><a href="https://wa.me/?text='+encodeURIComponent(item.title+' '+site+path)+'">Compartir por WhatsApp</a></p><p><a href="/contacto.html?tipo=eventos">Publica tu evento</a></p>';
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
 const {travel,social,singles}=collections(live,today,new Date());
 const dinners=dinnerDates(new Date());
 const dinnerLinks=dinners.length?'<h3>Cenas de Timeleft · Miraflores o San Isidro</h3><p>Miércoles de enero de 2027 a las 20:00. Entrada S/ 22.99. Comida y bebidas aparte.</p><ul class="picks">'+dinners.map(({date,url})=>'<li><a href="'+esc(url)+'">'+Number(date.slice(-2))+' de enero ↗</a></li>').join('')+'</ul>':'';
 const socialGuide='<p>¿Vas por tu cuenta? Elige una actividad que te interese y consulta si puedes inscribirte individualmente. Para una primera salida elige un lugar público y coordina con el organizador.</p>'+
 '<h2>Encuentros para solteros de 18 años o más</h2>'+(singles.length?cards(singles):'<p>Por ahora no hay encuentros confirmados. Solo incluimos aquí convocatorias explícitas para solteros adultos.</p>')+
 '<p><a href="https://www.citasrapidas.pe/calendario">Consultar el calendario de Citas Rápidas →</a></p>'+
 '<h2>Más opciones para solteros</h2><p>Sin fecha confirmada. Consulta al organizador antes de planificar tu salida.</p><ul class="picks">'+singlesContacts.map(([title,,url])=>'<li><a href="'+esc(url)+'">'+esc(title)+' ↗</a></li>').join('')+'</ul>'+
 '<h2>Planes abiertos en Lima</h2><p>Para socializar sin formato de citas. Consulta fechas, precios y cupos con cada organizador.</p>'+dinnerLinks+'<ul class="picks">'+openPlans.map(([title,,url])=>'<li><a href="'+esc(url)+'">'+esc(title)+' ↗</a></li>').join('')+'</ul>'+
 '<h2>Para conocer gente a través de una afición</h2><p>Prueba una caminata o un taller. Estas propuestas no son citas. Revisa edades, nivel y condiciones de participación en la fuente.</p>'+cards(social)+
 '<p><a href="/contacto.html?tipo=eventos">Proponer un encuentro organizado</a> · <a href="/">Volver a la agenda</a></p>';
 publish('/conocer-gente.html',template('Planes para conocer gente en Perú y encuentros para solteros','Ideas para salir por tu cuenta, compartir aficiones y encontrar eventos para solteros adultos.','/conocer-gente.html',socialGuide,null));
 const partners=`<p><a href="#english" lang="en">English · International tour operators ↓</a></p>
 <h2>Presenta tu experiencia en Perú</h2><p>¿Ofreces una ruta para viajeros locales o internacionales? Recibimos propuestas de operadores y agencias de cualquier país con actividades en Perú.</p>
 <ol><li>Indica la empresa, web oficial, destino, punto de encuentro y duración.</li><li>Detalla fechas, idiomas del guía, precio y moneda, inclusiones, accesibilidad y condiciones de cancelación.</li><li>Adjunta el enlace público de reserva. Revisamos cada propuesta antes de incluirla en la agenda.</li></ol>
 <p><a href="/contacto.html?tipo=turismo">Enviar propuesta turística →</a></p>
 <section id="english" lang="en"><h2>List your Peru tours on RelaxPerú</h2><p>We welcome operators and agencies worldwide offering experiences in Peru. Send your company website, route, meeting point, dates, duration, guide languages, rates and currency, inclusions, accessibility, cancellation terms and public booking link.</p><p>We review submissions before publication. Travelers book directly with the provider.</p><p><a href="mailto:turismo@relaxperu.com?subject=Peru%20tour%20submission">Submit your tour by email →</a></p></section>
 <h2>Salidas en la agenda</h2>`+cards(travel.slice(0,5))+'<p><a href="/turismo-peru.html">Explorar turismo en Perú →</a></p>';
 publish('/operadores-turisticos.html',template('Operadores turísticos en Perú · Peru tour operators','Presenta tus rutas en Perú. Submit Peru tours and experiences for editorial review.','/operadores-turisticos.html',partners,null));
 const welcome='<p>Descubre actividades por fecha, lugar y precio.</p><nav>'+Object.entries(sections).map(([k,[t]])=>'<a href="/'+k+'.html">'+esc(t)+'</a> · ').join('')+'<a href="/conocer-gente.html">Conocer gente</a> · <a href="/operadores-turisticos.html">Operadores turísticos</a></nav><h2>Próximos eventos</h2>'+cards(live.slice(0,8))+'<h2>Viajes y escapadas</h2>'+cards(travel.slice(0,4));
 writeFileSync(join(dir,'index.html'),template('Eventos, turismo y planes en Perú','Qué hacer en Lima, Callao y regiones. Explora conciertos, planes gratis, viajes y actividades para conocer gente.','/',welcome,{'@context':'https://schema.org','@type':'WebSite',name:'RelaxPerú',url:site+'/'},true).replace('<link rel="stylesheet" href="/legal.css" id="rp-intro">',''));
 writeFileSync(join(dir,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(path=>'<url><loc>'+site+esc(path)+'</loc></url>').join('')+'</urlset>');
}
