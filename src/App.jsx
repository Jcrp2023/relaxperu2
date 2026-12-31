import concerts from './data/concerts.json';
import PlaceSearch from './PlaceSearch';
import {collections,singlesRows,openPlans,singlesContacts,dinnerDates} from './encounters.js';
import {plans,similar,seasonal} from './picks';
import './picks.css';
import {outings} from './outings';
import {sections,fromLocation,eventHref} from './discovery';
import Visitors, {VisitorArt} from './Visitors';
import {topics, tourismTopic, touristActivities} from './tourism';
import classifications from './data/event-classifications.json';
import areas from './data/directory.json';
import agenda from './data/agenda.json';
import cultura from './data/cultura.json';
import {compileAgenda, nextWeek, openUsually} from './daily';
import {MACRO_NODE_BY_CATEGORY} from './catalog';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import Calendar from './Calendar';
import { activities } from './data/activities';
import { localAgenda } from './data/local-agenda';
import { sources } from './data/sources';
import autoActivities from './data/auto-activities.json';
import vaopeActivities from './data/vaope-activities.json';
import {
  byPeriod, startingPrice, agendaCategories, agendaCategory, dedupeActivities, editorialStatus, filterActivities, limaDate,
  safePosterUrl, safeSourceUrl, upcomingSessions
} from './catalog';
import { calendarCounts, routeDefaults, routeHref, visibleDays } from './agenda-view';

const catalogActivities = dedupeActivities([...compileAgenda([...agenda,...cultura,...singlesRows,...concerts]), ...outings,...touristActivities, ...localAgenda, ...activities, ...autoActivities, ...vaopeActivities]).map(item=>classifications[item.id]?{...item,...classifications[item.id]}:item);
const localActivities = catalogActivities;

const categoryKeys = ['all', ...agendaCategories, 'other'];
const statusKeys = ['all', 'announced', 'pending', 'sold-out', 'undated'];
const symbols = { art:'◉',outdoors:'☀',familyPlans:'☆',sports:'⚽', all: '✧', theater: '◈', concerts: '♫', fairs: '✦', trips: '⌖', other: '✳' };

const copy = {
  es: {
    art:'Arte y museos', outdoors:'Aire libre', familyPlans:'Familia', sports:'Deportes', tourists:'Turismo', explore: 'Agenda', calendar: 'Calendario', saved: 'Guardados', sources: 'Fuentes', language: 'Cambiar a inglés',
    location: 'PERÚ · AGENDA DE EVENTOS', heading: 'Sal de la rutina.', highlight: 'Encuentra tu plan.',
    intro: 'Encuentra eventos, viajes y planes para conocer gente en Perú.',
    cta: 'Explorar agenda', featured: 'Explora la agenda', plan: 'plan', plans: 'planes',
    all: 'Todos', theater: 'Teatro', concerts: 'Conciertos', fairs: 'Ferias', trips: 'Viajes y tours', other: 'Otros planes',
    category: 'Categoría', search: 'Buscar plan, lugar u organizador', city: 'Zona', both: 'Todo el Perú',
    when: 'Cuándo', anytime: 'Cualquier fecha', today: 'Hoy', week: 'Próximos 7 días', weekend: 'Este fin de semana',
    undated: 'Sin fecha fija', exactDate: 'Fecha exacta', audience: 'Público', anyAudience: 'Todos los públicos',
    kids: 'Apto para niños', adult: 'Solo adultos', unknown: 'Edad mínima sin verificar', age: 'Edad del asistente',
    ageHelp: 'La búsqueda por edad solo incluye fichas con una edad mínima publicada.', ageExample: 'Ej. 8', ageFrom: 'Desde',
    years: 'años', allAges: 'Todas las edades', status: 'Estado', anyStatus: 'Todos los estados',
    announced: 'Fecha anunciada', pending: 'Por confirmar', 'sold-out': 'Agotado', cancelled: 'Cancelado',
    clear: 'Limpiar filtros', noResults: 'No encontramos planes con estos filtros.',
    noResultsText: 'Cambia la fecha, la zona o el público para ver más opciones.',
    noSaved: 'Aún no hay planes guardados.', noSavedText: 'Usa el corazón de una ficha para guardarla en este navegador.',
    noCalendar: 'Elige otro día o ajusta los filtros.', previousMonth: 'Mes anterior', nextMonth: 'Mes siguiente',
    calendarHint: 'Selecciona un día para ver sus planes. Las experiencias sin fecha fija aparecen en la agenda.',
    details: 'Ver detalles', save: 'Guardar plan', remove: 'Quitar de guardados', close: 'Cerrar ficha',
    missing: 'Esta ficha no está disponible.', source: 'Fuente', reviewed: 'Última revisión',
    schedule: 'Fecha y hora', noUpcoming: 'Sin próximas funciones',
    verify: 'Consulta horarios, cupos y condiciones directamente en la fuente.', viewSource: 'Abrir fuente original',
    share: 'Copiar enlace', copied: 'Enlace copiado', shareError: 'No se pudo copiar el enlace.',
    sourcesIntro: 'Carteleras y organizadores consultados para la revisión editorial de la agenda.',
    tickets: 'Boletería o plataforma', discovery: 'Descubrimiento', travelSource: 'Turismo', organizer: 'Organizador',
    joinnus: 'Algunas fichas restringen la consulta. Cuando el recinto confirma una función, indicamos si faltan verificar los cupos.',
    eventbrite: 'El listado de Lima limita la consulta. Los anuncios sin verificación completa figuran por confirmar.',
    vamos: 'Enlace de consulta directa a su cartelera.', contact: 'Contacto', terms: 'Términos', privacy: 'Privacidad',
    legal: 'Las compras y reservas se realizan en la fuente enlazada.', illustrative: 'Imagen IA',
    clearDay: 'Quitar fecha'
  },
  en: {
    art:'Art & museums', outdoors:'Outdoors', familyPlans:'Family', sports:'Sports', tourists:'Travel', explore: 'Listings', calendar: 'Calendar', saved: 'Saved', sources: 'Sources', language: 'Switch to Spanish',
    location: 'PERU · EVENTS', heading: 'Break the routine.', highlight: 'Find your next plan.',
    intro: 'Find events, trips and ways to meet people across Peru.',
    cta: 'Explore listings', featured: 'Explore events', plan: 'plan', plans: 'plans',
    all: 'All', theater: 'Theater', concerts: 'Concerts', fairs: 'Fairs', trips: 'Trips and tours', other: 'Other plans',
    category: 'Category', search: 'Search plans, places or organizers', city: 'Area', both: 'All Peru',
    when: 'When', anytime: 'Any date', today: 'Today', week: 'Next 7 days', weekend: 'This weekend',
    undated: 'No fixed date', exactDate: 'Exact date', audience: 'Audience', anyAudience: 'Any audience',
    kids: 'Suitable for children', adult: 'Adults only', unknown: 'Minimum age unverified', age: 'Attendee age',
    ageHelp: 'The age filter only includes listings with a published minimum age.', ageExample: 'E.g. 8', ageFrom: 'Ages',
    years: 'years', allAges: 'All ages', status: 'Status', anyStatus: 'Any status',
    announced: 'Date announced', pending: 'To be confirmed', 'sold-out': 'Sold out', cancelled: 'Cancelled',
    clear: 'Reset filters', noResults: 'No plans match these filters.',
    noResultsText: 'Change the date, area or audience to see more options.',
    noSaved: 'No saved plans yet.', noSavedText: 'Use the heart on a listing to save it in this browser.',
    noCalendar: 'Choose another day or adjust the filters.', previousMonth: 'Previous month', nextMonth: 'Next month',
    calendarHint: 'Choose a day to see its plans. Experiences without a fixed date are in the listings.',
    details: 'View details', save: 'Save plan', remove: 'Remove saved plan', close: 'Close listing',
    missing: 'This listing is unavailable.', source: 'Source', reviewed: 'Last reviewed',
    schedule: 'Date and time', noUpcoming: 'No upcoming performances',
    verify: 'Check times, availability and conditions directly with the source.', viewSource: 'Open original source',
    share: 'Copy link', copied: 'Link copied', shareError: 'Could not copy the link.',
    sourcesIntro: 'Browse the listings and organizers used to check this calendar.',
    tickets: 'Ticket seller or platform', discovery: 'Discovery', travelSource: 'Tourism', organizer: 'Organizer',
    joinnus: 'Some listings restrict access. When the venue confirms a show, we indicate if availability is unverified.',
    eventbrite: 'The Lima listings restrict access. Entries that cannot be fully checked are marked to be confirmed.',
    vamos: 'Open the event listings directly.', contact: 'Contact', terms: 'Terms', privacy: 'Privacy',
    legal: 'Buy or book through the linked source.', illustrative: 'AI illustration',
    clearDay: 'Clear date'
  }
};

function readStorage(key) {
  try {
    const value = localStorage.getItem(`relaxperu:${key}`);
    return key === 'lang' && ['es', 'en'].includes(value) ? value : JSON.parse(value);
  }
  catch { return null; }
}
function saveStorage(key, value) {
  try { localStorage.setItem(`relaxperu:${key}`, JSON.stringify(value)); }
  catch { /* Private browsing may disable local storage. */ }
}
function itemText(item, key, lang) {
  return (lang === 'en' && item[`${key}En`]) || item[key];
}
function formatDay(iso, lang, options = { day: 'numeric', month: 'short' }) {
  return new Intl.DateTimeFormat(lang === 'es' ? 'es-PE' : 'en-US', { ...options, timeZone: 'America/Lima' })
    .format(new Date(`${iso}T12:00:00-05:00`));
}
function formatSession(iso, lang) {
  return new Intl.DateTimeFormat(lang === 'es' ? 'es-PE' : 'en-US', {
    timeZone: 'America/Lima', weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit'
  }).format(new Date(iso));
}
function ageLabel(item, t) {
  if (item.maxAge && item.minAge) return item.minAge+'–'+item.maxAge+' '+t.years;
  if (item.minAge === 0) return t.allAges;
  if (Number.isInteger(item.minAge)) return `${t.ageFrom} ${item.minAge} ${t.years}`;
  return t.unknown;
}

function EventImage({ item, t }) {
  const [failed, setFailed] = useState(false);
  const official = item.imageUrl && safePosterUrl(item.imageUrl) && !failed;
  const picture=/dinosaurios/i.test(item.title)?0:/parque de las leyendas/i.test(item.title)?1:/juegos infantiles|día de parque en/i.test(item.title)?2:agendaCategory(item)==='sports'?3:null;
  if(!official && picture!==null)return <><span className="scene play-art" aria-hidden="true"><span style={{backgroundPosition:(picture%2?'99%':'1%')+' '+(picture>1?'99%':'1%')}}/></span><span className="image-caption">{t.illustrative}</span></>;
  if(!official && tourismTopic(item))return <><VisitorArt item={item}/><span className="image-caption">{t.illustrative}</span></>;
  const art = /salsa|cumbia|jazz|orquesta|folclore/i.test(item.title)?7:
    /navid|christmas|noel/i.test(item.title)&&agendaCategory(item)!=='theater'?8:
    ({art:3,concerts:0,fairs:2,trips:6,theater:1,outdoors:5,familyPlans:4})[agendaCategory(item)]??6;
  return <>
    <img src={official ? item.imageUrl : `/photos/${art}.webp`} alt="" loading="lazy"
      onError={official ? () => setFailed(true) : undefined}/>
    <span className="image-caption">{official ? item.source : t.illustrative}</span>
  </>;
}
function Status({ item, t }) {
  const status = editorialStatus(item);
  return <span className={`status-pill status-${status}`}>{t[status]}</span>;
}

function priceOf(item,lang){
  const value=item.price;
  if(!value)return '';
  return (lang==='en' && ({'S/ 100 (adulto)':'S/ 100 (adult)','S/ 80 (adulto)':'S/ 80 (adult)',Gratis:'Free', Consultar:'Check price','Por consultar':'Check price'})[value])||value;
}
function Card({ item, clock, now, route, date, saved, lang, t, onSave, onRoute }) {
  const detailRoute = { ...route, plan: item.id };
  return <article className="plan-card">
    <div className={`card-art ${item.imageUrl ? 'poster-real' : ''}`}>
      <EventImage item={item} t={t}/>
      <span className="kind-pill">{route.view==='turistas' ? topics[tourismTopic(item)][lang==='es'?0:1] : t[agendaCategory(item)]}</span>
      <button type="button" className={`save-button ${saved ? 'is-saved' : ''}`}
        onClick={() => onSave(item.id)} aria-pressed={saved} aria-label={saved ? t.remove : t.save}>♥</button>
    </div>
    <div className="card-content">
      <p className="card-kicker">{item.city} <span>·</span> {item.district}</p>
      <h3><a href={eventHref(item)} onClick={event => {countAction('ficha');onRoute(event, detailRoute)}}>{itemText(item, 'title', lang)}</a></h3>
      <div className="card-badges">{date && item.slots?.[date]?.length>0 && item.slots[date].every(h=>Date.parse(date+'T'+h+':00-05:00')<=now.getTime())?<span className="elapsed">{lang==='es'?'Hora de inicio pasada':'Start time passed'}</span>:!item.slots&&<Status item={item} t={t}/>}{item.kids === true && <span className="age-pill">{t.kids}</span>}</div>
      <p className="card-description">{itemText(item, 'description', lang)}</p>
      <div className="card-meta">{!date && (item.topic||route.view==="turistas") && item.scheduleNote && <span>{itemText(item,'scheduleNote',lang)}</span>}{date && <span>{formatDay(date, lang)} {item.slots?.[date]?.filter(time=>!item.sessions||Date.parse(date+'T'+time+':00-05:00')>clock.getTime()).join(' / ')}</span>}<span>{priceOf(item,lang)||ageLabel(item,t)}</span></div>
      <div className="card-bottom"><span className="source-name">{item.source}</span>
        <a className="card-link" href={eventHref(item)} onClick={event => {countAction('ficha');onRoute(event, detailRoute)}}>{t.details} ↗</a>
      </div>
    </div>
  </article>;
}

function Notes({item,lang}){
  const key='notes:'+item.id;
  const [data,set]=useState(()=>readStorage(key)||{rating:'',note:''});
  function edit(field,value){const updated={...data,[field]:value};set(updated);saveStorage(key,updated)}
  return <details className="personal"><summary>{lang==='es'?'Mi valoración y notas · solo en este navegador':'My rating and notes · this browser only'}</summary>
    <select aria-label={lang==='es'?'Valoración':'Rating'} value={data.rating} onChange={e=>edit('rating',e.target.value)}><option value="">—</option>{[1,2,3,4,5].map(i=><option key={i} value={i}>{'★'.repeat(i)}</option>)}</select>
    <textarea placeholder={lang==='es'?'Escribe una nota privada':'Write a private note'} maxLength={1000} value={data.note} onChange={e=>edit('note',e.target.value)}/>
  </details>
}
function Detail({ related, selectedDay, item, saved, lang, t, today, now, onClose, onSave, onShare }) {
  const [picked,pick]=useState('');
  const dialog = useRef(null);
  useEffect(() => {
    const node = dialog.current;
    const opener = document.activeElement;
    node.showModal();
    document.body.classList.add('has-dialog');
    return () => {
      node.close();
      document.body.classList.remove('has-dialog');
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, []);

  const sessions = item ? upcomingSessions(item, now) : [];
  const available=selectedDay?sessions.filter(x=>x.startsWith(selectedDay)):sessions;
  const chosen=available.includes(picked)?picked:available[0];
  const ticket= item?.sales?.[chosen] || item?.ticketUrl;
  return <dialog ref={dialog} className="modal" aria-labelledby="detail-title"
    onCancel={event => { event.preventDefault(); onClose(); }}
    onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="modal-shell">
      <button className="modal-close" type="button" onClick={onClose} aria-label={t.close} autoFocus>×</button>
      {!item ? <div className="modal-body"><h2 id="detail-title">{t.missing}</h2>
        <button className="outline-button" type="button" onClick={onClose}>{t.close}</button>
      </div> : <>
        <div className={`modal-art ${item.imageUrl ? 'poster-real' : ''}`}><EventImage key={item.id} item={item} t={t}/></div>
        <div className="modal-body">
          <p className="card-kicker">{t[agendaCategory(item)]} · {item.city}</p>
          <h2 id="detail-title">{itemText(item, 'title', lang)}</h2>
          <div className="card-badges"><Status item={item} t={t}/></div>
          <p className="modal-description">{itemText(item, 'description', lang)}</p>
          <div className="detail-facts">
            {item.price && <div><p><strong>{lang==='es'?'Entrada':'Admission'}</strong><small>{priceOf(item,lang)}</small></p></div>}
            <div><p><strong>{item.venue || item.city}</strong><small>{item.district}, {item.city}</small></p></div>
            {item.organizer && <div><p><strong>{t.organizer}</strong><small>{item.organizer}</small></p></div>}
            <div><p><strong>{t.schedule}</strong>
              <small>{item.scheduleNote ? [item.days?.map(d=>new Intl.DateTimeFormat(lang,{weekday:'short',timeZone:'UTC'}).format(new Date(Date.UTC(2026,11,13+d)))).join(', '),itemText(item, 'scheduleNote', lang)].filter(Boolean).join(' · ') : item.sessions
                ? (item.sessions.filter(x=>x.slice(0,10)>=today).map(session => formatSession(session, lang)).join(' · ') || t.noUpcoming)
                : item.dates
                  ? (item.dates.filter(day => day >= today).map(day => [formatDay(day, lang),...(item.slots?.[day]||[])].join(' ')).join(' · ') || t.noUpcoming)
                  : t.undated}</small></p></div>
            <div><p><strong>{ageLabel(item, t)}</strong>
              {item.ageNote && <small>{itemText(item, 'ageNote', lang)}</small>}</p></div>
            <div><p><strong>{t.source} · {item.source}</strong>
              {item.reviewedAt && <small>{t.reviewed} · {formatDay(item.reviewedAt, lang, { dateStyle: 'long' })}</small>}</p></div>
          </div>
          <Notes key={item.id} item={item} lang={lang}/>
          <p className="detail-notice">{itemText(item, 'confirmationNote', lang) || t.verify}</p>
          <div className="modal-actions">
            {safeSourceUrl(ticket)&&<a onClick={()=>countAction('entradas')} href={ticket} target="_blank" rel="noopener noreferrer" className="primary-button">{lang==='es'?'Entradas en':'Tickets at'} {new URL(ticket).hostname.replace(/^(www|compra)\./,'')} ↗</a>}
            {item.venue && <a className="outline-button" target="_blank" rel="noopener noreferrer" href={'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent([item.venue,item.district,item.city,'Perú'].join(', '))}>{lang==='es'?'Cómo llegar':'Directions'} ↗</a>}
            {available.length>1 && <label className="agenda-field"><span>{lang==='es'?'Función para agendar':'Showtime to save'}</span><select value={chosen} onChange={e=>pick(e.target.value)}>{available.map(time=><option key={time} value={time}>{formatSession(time,lang)}</option>)}</select></label>}
            {available.length>0 && <a className="outline-button" target="_blank" rel="noopener noreferrer" href={'https://calendar.google.com/calendar/render?'+new URLSearchParams({action:'TEMPLATE',text:item.title,location:[item.venue,item.district,item.city].join(', '),details:ticket||item.url,dates:[0,60].map(min=>new Date(Date.parse(chosen)+min*60000).toISOString().replace(/[-:]/g,'').split('.')[0]+'Z').join('/')})}>{lang==='es'?'Agendar inicio (1 h)':'Calendar (1 h)'}</a>}
            {safeSourceUrl(item.url) && item.url!==ticket && <a onClick={()=>countAction('fuente')} href={item.url} target="_blank" rel="noopener noreferrer" className="primary-button">{t.viewSource} ↗</a>}
            {safeSourceUrl(item.referenceUrl) && <a href={item.referenceUrl} target="_blank" rel="noopener noreferrer" className="outline-button">{item.referenceSource} ↗</a>}
            <button className="outline-button" type="button" aria-pressed={saved} onClick={() => onSave(item.id)}>♡ {saved ? t.remove : t.save}</button>
            <a className="outline-button" href={'https://wa.me/?text='+encodeURIComponent(item.title+' '+new URL(eventHref(item),location.origin).href)} target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>
            <button className="outline-button" type="button" onClick={onShare}>{t.share}</button>
          </div>
          {related.length>0 && <div className="rp-next"><h3>{lang==='es'?'También te puede interesar':'You may also like'}</h3>{related.map(i=><a key={i.id} href={eventHref(i)}>{i.title} · {i.district} ↗</a>)}</div>}
        </div>
      </>}
    </div>
  </dialog>;
}

function SourceDirectory({ t }) {
  const [query,setQuery]=useState('');
  const norm=x=>x.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'');
  const matching=areas.filter(a=>norm([a.title,...a.links.flat()].join(' ')).includes(norm(query.trim())));
  const es=t===copy.es;
  return <section id="planes" className="container catalog" aria-labelledby="sources-title">
    <div className="catalog-top"><h2 id="sources-title">{t.sources}<span className="heading-dot">.</span></h2>
      <p className="catalog-subtitle">{t.sourcesIntro}</p></div>
    <div className="directory">
      <h3>{es?'Explora las 22 áreas de interés':'Explore 22 areas of interest'}</h3>
      <p>{es?'Consulta la programación de cada entidad. Los enlaces de este directorio no cuentan como eventos.':'Check each provider’s schedule. Directory links are excluded from event totals.'}</p>
      <label className="agenda-field"><span>{es?'Buscar tema o fuente':'Search topic or source'}</span><input type="search" value={query} placeholder="K-pop, Cusco, ballet…" onChange={e=>setQuery(e.target.value)}/></label>
      {!matching.length && <p>{es?'Prueba con otro término.':'Try a different term.'}</p>}
      {matching.map(a=><details key={a.title} open={!!query}><summary>{a.title}</summary>{a.links.map(([name,url])=><a href={url} key={url} rel="noopener noreferrer" target="_blank">{name} ↗</a>)}</details>)}
    </div>
    <div className="source-grid">{sources.filter(source => safeSourceUrl(source.url)).map(source => <article className="source-card" key={source.name}>
      <p>{t[source.type]}</p><h3><a href={source.url} target="_blank" rel="noopener noreferrer">{source.name} <span aria-hidden="true">↗</span></a></h3>
      {source.note && <p>{t[source.note]}</p>}
    </article>)}</div>
  </section>;
}

function countAction(action){
  try {
    if(navigator.globalPrivacyControl || navigator.doNotTrack==='1')return;
    fetch('/api/solicitudes?metric=1',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({action})}).catch(()=>{});
  }catch{}
}
function Explore({live,es,lang,today,now}){
  const [mode,change]=useState('travel');
  const dinners=dinnerDates(now);
  const groups=collections(live,today,now);
  const modes=es?{travel:'Viajar por Perú',social:'Conocer gente',singles:'Solteros 18+'}:{travel:'Travel Peru',social:'Meet people',singles:'Singles 18+'};
  const pick=groups[mode], seen=new Set();
  const choices=pick.filter(x=>{
    const key=mode==='travel'?x.district:mode==='singles'?x.id:x.title;
    if(seen.has(key))return false;
    seen.add(key);return true;
  }).slice(0,3);
  return <section className="container discover-rp" aria-label={es?'Descubre planes':'Find plans'}>
    <div className="rp-switch">{Object.entries(modes).map(([key,label])=>
      <button type="button" key={key} aria-pressed={mode===key} onClick={()=>change(key)}>{label}</button>)}</div>
    <div className="rp-feature" aria-live="polite">
      <div className={'rp-cover rp-'+mode}>
        <h2>{mode==='travel'?(es?'Tu próxima escapada':'Your next getaway'):mode==='social'?(es?'Ve por tu cuenta':'Go solo'):(es?'Encuentros para solteros':'Singles events')}</h2>
        <a href={mode==='travel'?'/turismo-peru.html':'/conocer-gente.html'} onClick={()=>mode==='travel'&&countAction('turismo')}>{mode==='travel'?(es?'Explorar destinos':'Explore destinations'):(es?'Ver guía social':'Social guide')} →</a>
      </div>
      <div className="rp-options">
        {mode==='social'&&<p>{es?'Ideas para compartir una afición. Son actividades abiertas, sin formato de citas.':'Explore a shared interest. These are not dating events.'}</p>}
        {choices.map(x=><a key={x.id} href={eventHref(x)} onClick={()=>countAction('ficha')}>
          <time dateTime={x.nextDay}>{formatDay(x.nextDay,lang)}</time><span>{x.title}<small>{[x.district,x.department,x.price,mode==='singles'&&x.slots?.[x.nextDay]?.[0]].filter(Boolean).join(' · ')}</small></span><b>↗</b></a>)}
        {mode==='singles'&&<>
          {!choices.length&&<p>{es?'Consulta las próximas convocatorias de citas rápidas.':'Check for upcoming speed dating dates.'}</p>}
          <a href="https://www.citasrapidas.pe/calendario">{es?'Calendario de Citas Rápidas':'Speed dating calendar'} ↗</a>
          <details>
            <summary style={{cursor:'pointer',fontWeight:700,color:'#553797'}}>{es?'Más opciones para solteros · Lima, Arequipa, Trujillo y en línea':'More options · Lima, Arequipa, Trujillo and online'}</summary>
            <small>{es?'Sin fecha confirmada. Consulta la próxima convocatoria con el organizador.':'No confirmed dates. Ask the organizer about future events.'}</small>
            {singlesContacts.map(([title,en,url])=><a key={url} href={url}>{es?title:en} ↗</a>)}
          </details>
          <p>{es?'También en Lima · Planes abiertos para socializar, sin formato de citas. Consulta fechas y cupos.':'Also in Lima · Open social activities, not dating events. Check dates and availability.'}</p>
          {dinners.length>0&&<div>
            <strong>{es?'Cenas de Timeleft · Miraflores o San Isidro':'Timeleft dinners · Miraflores or San Isidro'}</strong>
            <small>{es?'20:00 · Entrada S/ 22.99. Comida y bebidas aparte.':'8 pm · S/ 22.99 entry. Food and drinks extra.'}</small>
            <div style={{display:'flex',flexWrap:'wrap',gap:8,marginTop:8}}>
              {dinners.map(({date,url})=><a key={date} href={url} style={{background:'#f1edff',color:'#482895',padding:'10px 12px',borderRadius:18}}>{formatDay(date,lang)} ↗</a>)}
            </div>
          </div>}
          {openPlans.slice(dinners.length?1:0).map(([title,en,url])=><a key={url} href={url}>{es?title:en} ↗</a>)}
          <button type="button" onClick={()=>change('social')}>{es?'Más planes para conocer gente':'More social plans'} →</button>
          <a href="/contacto.html?tipo=eventos">{es?'Proponer un encuentro para solteros':'Submit a singles event'} ↗</a>
        </>}
        {!choices.length&&mode!=='singles'&&<><p>{es?'Aún no hay fechas confirmadas en esta selección.':'No confirmed dates in this selection yet.'}</p>
          <a href="/contacto.html?tipo=eventos">{es?'Proponer un evento':'Submit an event'} ↗</a></>}
      </div>
    </div>
    <a className="rp-partners" href={'/operadores-turisticos.html'+(es?'':'#english')}>{es?'¿Organizas viajes en Perú? Presenta tu ruta':'Bring your tours to RelaxPerú'} · Tour operators ↗</a>
  </section>
}

export default function App() {
  const [lang, setLang] = useState(() => readStorage('lang') === 'en' ? 'en' : 'es');
  const [route, setRoute] = useState(() => fromLocation(location));
  const [favorites, setFavorites] = useState(() => {
    const ids = readStorage('favorites');
    return Array.isArray(ids) ? ids.filter(id => typeof id === 'string') : [];
  });
  const [compact,setCompact]=useState(()=>readStorage('compact')===true);
  const [advanced,expand]=useState(()=>Boolean(route.period||route.city!=='all'||route.status!=='all'||route.age||route.interest||route.audience!=='all'));
  const [allDay,setAllDay]=useState(true);
  const [toast, setToast] = useState('');
  const [now, setNow] = useState(() => new Date());
  const t = copy[lang];
  const today = limaDate(now);
  const dayStart=useMemo(()=>new Date(today+'T00:00:00-05:00'),[today]);
  const clock=allDay?dayStart:now;
  const touring = route.view==='turistas';
  const visitorItems=useMemo(()=>touring ? filterActivities(localActivities,{},today,clock).filter(x=>tourismTopic(x)&&editorialStatus(x)!=='cancelled') : [],[touring,today,clock]);
  const basePool = useMemo(()=>touring ? localActivities.filter(x=>tourismTopic(x) && (!route.topic||tourismTopic(x)===route.topic)) : localActivities,[touring,route.topic]);
  const pool=useMemo(()=>byPeriod(basePool,route.period,clock),[basePool,route.period,clock]);
  const districts=useMemo(()=>[...new Set(filterActivities(pool,{city:route.city,region:route.region,province:route.province},today,clock).map(x=>x.district).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es')),[today,clock,route.city,route.region,route.province,pool]);
  const favoritesOnly = route.view === 'guardados';
  const inCalendar = route.view === 'calendario';
  const currentMonth = today.slice(0, 7);
  const month = [currentMonth, route.month || route.exactDate.slice(0, 7)].sort().at(-1);
  const detail = route.plan ? pool.find(item=>item.id===route.plan) || catalogActivities.find(item => item.id === route.plan) : null;
  const live=useMemo(()=>plans(catalogActivities,today),[today]);
  const guides=useMemo(()=>seasonal(live,today),[live,today]);
  const related=useMemo(()=>detail?similar(live,detail):[],[live,detail]);
  const [popular,setPopular]=useState([]);
  useEffect(()=>{
    fetch('/api/solicitudes?popular=1').then(r=>r.ok?r.json():null).then(data=>{
      if(Array.isArray(data?.ids))setPopular(data.ids);
    }).catch(()=>{});
  },[]);
  const top=popular.map(id=>live.find(i=>i.id===id)).filter(Boolean).slice(0,3);
  useEffect(()=>{
    let canonical=document.head.querySelector('link[rel="canonical"]');
    if(!canonical){canonical=document.createElement('link');canonical.rel='canonical';document.head.append(canonical)}
    const section=location.pathname.slice(1).replace(/\.html$/,'');
    canonical.href='https://www.relaxperu.com'+(detail?eventHref(detail):Object.hasOwn(sections,section)?location.pathname:'/');
  },[detail,route]);
  useEffect(()=>{
    if(!detail?.slots||navigator.globalPrivacyControl||navigator.doNotTrack==='1')return;
    fetch('/api/solicitudes?view=1',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({id:detail.id})}).catch(()=>{});
  },[detail?.id]);

  useEffect(() => {
    const sync = () => setRoute(fromLocation(location));
    window.addEventListener('popstate', sync);
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => { window.removeEventListener('popstate', sync); clearInterval(timer); };
  }, []);
  useEffect(() => { saveStorage('lang', lang); document.documentElement.lang = lang; }, [lang]);
  useEffect(() => { saveStorage('favorites', favorites); }, [favorites]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 2500);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    if (location.search && !new URLSearchParams(location.search).has('plan') && fromLocation(location).view!=='turistas') {
      document.getElementById('planes')?.scrollIntoView({ behavior: 'instant' });
    }
  }, []);

  const visible = useMemo(
    () => filterActivities(pool, { ...route, favorites, favoritesOnly }, today, clock)
      .filter(item => route.status === 'cancelled' || editorialStatus(item) !== 'cancelled'),
    [route, favorites, favoritesOnly, today, clock,pool]
  );
  const counts = useMemo(() => {

    const matches = filterActivities(pool, { ...route, favorites, favoritesOnly, when:inCalendar?route.when:'all', exactDate: '' }, today, clock)
      .filter(item => route.status === 'cancelled' || editorialStatus(item) !== 'cancelled');
    return calendarCounts(matches, today, clock, inCalendar?route.when:"all");
  }, [route, inCalendar, today, clock, favorites, favoritesOnly,pool]);
  const firstTime=(item,day)=>item.slots?.[day]?.find(time=>!item.sessions||Date.parse(day+'T'+time+':00-05:00')>clock.getTime())||'';
  const results = visible.map(item => ({
    item,
    day: route.exactDate || visibleDays(item, today, clock, route.when).find(date => !inCalendar || date.startsWith(month))
  }));
  const districtConcerts=useMemo(()=>route.district && route.view==='agenda' && ['all','concerts'].includes(route.agenda)
    ? filterActivities(localActivities,{district:route.district,region:route.region,province:route.province,city:route.city,agenda:'concerts'},today,clock)
        .filter(x=>x.kind==='event' && editorialStatus(x)!=='cancelled') : [],[pool,route,today,clock]);
  const shown = inCalendar ? results.filter(result => result.day) : results;
  const sortKey=({day,item})=>{
    const h=firstTime(item,day);
    const started=day===today && h && Date.parse(day+'T'+h+':00-05:00')<=now.getTime();
    return (day||'9999')+(started?'2':h?'0':'1')+h;
  };
  shown.sort((a,b)=>(route.order==='price' ? startingPrice(a.item)-startingPrice(b.item) : 0)||sortKey(a).localeCompare(sortKey(b))||a.item.title.localeCompare(b.item.title,lang));

  const selected=route.exactDate || (route.when==='today'?today:'');
  const extras=selected && selected>=today ? filterActivities(pool.filter(x=>openUsually(x,selected)),{...route,exactDate:'',when:'all',favorites,favoritesOnly},today,clock):[];
  const es=lang==='es';
  const extraFilters=['period','city','age','interest','status','audience','when','exactDate'].filter(k=>route[k]!==routeDefaults[k]).length;
  function update(next, { replace = false, scroll = false } = {}) {
    const href = routeHref(next);
    if (href !== `${location.pathname}${location.search}${location.hash}`) {
      const state = next.plan && !route.plan && !replace ? { openedPlan: true } : {};
      history[replace ? 'replaceState' : 'pushState'](state, '', href);
    }
    setRoute(next);
    if(scroll && next.view==='turistas')window.scrollTo(0,0);
    else if (scroll) requestAnimationFrame(() => document.getElementById('planes')?.scrollIntoView({ behavior: 'instant' }));
  }
  function link(event, next, scroll = false) {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    update(next, { scroll });
  }
  function patch(values, replace = false) { update({ ...route, ...values }, { replace }); }
  function navRoute(view) {
    return touring || ['turistas','fuentes', 'guardados'].includes(view) ? { ...routeDefaults, view } : { ...route, view, plan: '' };
  }
  function save(id) {
    setFavorites(previous => previous.includes(id) ? previous.filter(saved => saved !== id) : [...previous, id]);
  }
  async function share() {
    const url = new URL(detail?eventHref(detail):routeHref({ plan: route.plan }), location.origin);
    try { await navigator.clipboard.writeText(url.href); setToast(t.copied); }
    catch { setToast(t.shareError); }
  }
  function closeDetail() {
    if (history.state?.openedPlan) history.back();
    else patch({ plan: '' }, true);
  }

  return <>
    <header className="site-header">
      <div className="container header-inner">
        <a className="brand" href="/" aria-label="RelaxPerú"><span className="brand-mark">✳</span><span>relax<span>perú</span><i>.</i></span></a>
        <a onClick={()=>countAction('turismo')} href="/turismo-peru.html" className="tourism-cta" aria-current={touring?'page':undefined}>
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m16.6 7.4-3 6.2-6.2 3 3-6.2Z" fill="currentColor"/></svg>
          {t.tourists}<span aria-hidden="true">↗</span>
        </a>
        <nav aria-label={lang === 'es' ? 'Principal' : 'Main'}>
          {[['agenda', 'explore'], ['calendario', 'calendar'], ['guardados', 'saved'], ['fuentes', 'sources']].map(([view, name]) => <a
            key={view} href={routeHref(navRoute(view), '#planes')} onClick={event => link(event, navRoute(view), true)}
            aria-current={route.view === view && !['sports','familyPlans'].includes(route.agenda) ? 'page' : undefined}>{t[name]}{view === 'guardados' && favorites.length > 0 && <span className="nav-count">{favorites.length}</span>}</a>)}
          <a href="/actividades-con-ninos.html" aria-current={route.agenda==='familyPlans'?'page':undefined}>{t.familyPlans}</a>
          <a href="/deportes-lima.html" aria-current={route.agenda==='sports'?'page':undefined}>{t.sports}</a>
        </nav>
        <button className="lang-button" type="button" onClick={() => setLang(lang === 'es' ? 'en' : 'es')} aria-label={t.language}>{lang === 'es' ? 'EN' : 'ES'}</button>
      </div>
    </header>
    <main>
      {route.view === 'fuentes' ? <SourceDirectory t={t}/> : <>
        {route.view === 'agenda' && <section className="hero">
          <div className="container hero-grid">
            <div className="hero-copy"><p className="eyebrow"><span className="eyebrow-dot"/>{t.location}</p>
              {['sports','familyPlans'].includes(route.agenda)?<h1>{t[route.agenda]} <em>{es?'en Lima':'in Lima'}</em></h1>:<h1>{es?'¿Qué hacemos':'What’s on'} <em>{es?'hoy?':'today?'}</em></h1>}
              <p className="hero-intro">{route.agenda==='sports'?(es?'Partidos, carreras, escuelas deportivas y canchas para reservar.':'Games, races, sports schools and court rentals.'):route.agenda==='familyPlans'?(es?'Dinosaurios, animales, ciencia y parques infantiles.':'Dinosaurs, animals, science and playgrounds.'):es?'Viaja por Perú, descubre eventos y conoce gente con tus mismos intereses.':'Travel Peru, discover events and meet people who share your interests.'}</p>
              {['sports','familyPlans'].includes(route.agenda)?<div className="hero-links shortcuts">{(route.agenda==='sports'?[['Canchas','Courts'],['Escuelas','Schools'],['Vóley','Volleyball'],['Fútbol','Football']]:[['Dinosaurios','Dinosaurs'],['Leyendas','Zoo'],['Imaginación','Science'],['Juegos infantiles','Playgrounds']]).map(([q,en])=><a key={q} href={routeHref({...routeDefaults,agenda:route.agenda,search:q},'#planes')} onClick={event=>link(event,{...routeDefaults,agenda:route.agenda,search:q},true)}>{es?q:en}</a>)}</div>:<div className="hero-links"><a className="primary-button" href="#planes" onClick={event=>link(event,{...routeDefaults,when:'today'},true)}>{es?'Ver agenda de hoy':'Today’s events'} ↓</a>
              <a onClick={()=>countAction('turismo')} className="hero-travel" href="/turismo-peru.html">{es?'Explora el Perú':'Explore Peru'} ↗</a>
              <a href="#planes" onClick={event=>link(event,{...routeDefaults,free:'1'},true)}>{es?'Planes gratis':'Free events'} ↗</a></div>}
            </div>
            <div className="hero-visual" aria-hidden="true">{['sports','familyPlans'].includes(route.agenda)?<span className="scene play-art"><span style={{backgroundPosition:route.agenda==='sports'?'99% 99%':'1% 1%'}}/></span>:<img src="/illustrations/hero.webp" alt="" fetchPriority="high"/>}<span className="hero-illustration-caption">{t.illustrative}</span></div>
          </div>
        </section>}
        {route.view==='agenda' && !route.plan && Object.keys(routeDefaults).every(k=>route[k]===routeDefaults[k]) && <Explore today={today} now={now} live={live} es={es} lang={lang}/>}
        {route.view==='agenda' && route.agenda==='all' && !route.search && !route.exactDate && route.city==='all' && !route.province && !route.region && !route.district &&
          <div className="container rp-season">
            {guides.length>0 && <nav aria-label="Temporada">{guides.map(g=><a key={g.slug} href={'/'+g.slug+'.html'}>{g.title} ↗</a>)}</nav>}
            {top.length>0 && <section><h2>{es?'Los más vistos':'Most viewed'} <small>{es?'Últimos 7 días':'Last 7 days'}</small></h2>
              <div>{top.map((i,n)=><a key={i.id} href={eventHref(i)}><b>0{n+1}</b><span>{i.title}<small>{i.district} · {formatDay(i.nextDay,lang)}</small></span></a>)}</div></section>}
          </div>}
        <section id="planes" className="catalog container">
          <PlaceSearch {...{route,patch,es,districts}}/>
          {touring ? <Visitors {...{route,patch,link,es,t}} items={visitorItems}/> : <>
          <div className="catalog-top">
            <h2>{favoritesOnly ? t.saved : inCalendar ? t.calendar : ['sports','familyPlans'].includes(route.agenda)?t[route.agenda]:t.featured}<span className="heading-dot">.</span></h2>
            <a href="/contacto.html?tipo=eventos" className="text-button">{es?'＋ Publica tu evento':'＋ Submit an event'}</a>
            <div className="view-switch">
              {['agenda', 'calendario'].map(view => <a key={view} className={route.view === view ? 'active' : ''}
                href={routeHref(navRoute(view), '#planes')} onClick={event => link(event, navRoute(view), true)}>
                {view === 'agenda' ? t.explore : t.calendar}
              </a>)}
            </div>
          </div>
          {!inCalendar && <div className="day-strip">{nextWeek(today).map((day,i)=>{
            const count=counts.get(day)||0;
            return <button key={day} aria-pressed={selected===day} onClick={()=>patch({when:'all',exactDate:selected===day?'':day,month:day.slice(0,7)})}>
              <strong>{i===0?t.today:formatDay(day,lang,{weekday:'short',day:'numeric'})}</strong>
              <span>{count} {count===1?(es?'evento':'event'):(es?'eventos':'events')}</span></button>
          })}</div>}
          <div className="category-list"  aria-label={t.category}>
            {categoryKeys.map(key => <a key={key} className={route.agenda === key ? 'category active' : 'category'}
              aria-current={route.agenda === key ? 'true' : undefined} href={routeHref({ ...route, agenda: key }, '#planes')}
              onClick={event => link(event, { ...route, agenda: key })}><span aria-hidden="true">{symbols[key]}</span>{t[key]}</a>)}
          </div>
          <div className={advanced?'filter-panel expanded':'filter-panel'}>
            <button className="filter-trigger" aria-expanded={advanced} onClick={()=>expand(!advanced)}>{es?'Más filtros':'More filters'} {extraFilters>0?'('+extraFilters+')':''} {advanced?'−':'+'}</button>
            <label className="agenda-field search-control"><span>{t.search}</span>
              <input type="search" placeholder={es?"Evento, lugar u organizador":"Event, venue or organizer"} value={route.search} maxLength={160} onChange={event => patch({ search: event.target.value }, true)}/></label>
            <label className="agenda-field" hidden={!!route.region||!!route.province}><span>{t.city}</span><select value={route.city} onChange={event => patch({ city: event.target.value,district:'',region:'',province:'' })}>
              <option value="all">{t.both}</option><option>Lima</option><option>Callao</option><option>Abancay</option><option>Cabana</option><option>Carhuaz</option><option>Cañete</option><option>Chavín de Huántar</option><option>Chiclayo</option><option>Huancavelica</option><option>Huaral</option><option>Huaraz</option><option>Huarochirí</option><option>Lambayeque</option><option>Oyón</option><option>Recuay</option><option>Tarma</option><option>Tumbes</option><option>Trujillo</option><option>Tarapoto</option><option>Tacna</option><option>Puno</option><option>Otuzco</option><option>Mollendo</option><option>Juliaca</option><option>Huancayo</option><option>Concepción</option><option>Chimbote</option><option>Ayacucho</option><option>Arequipa</option><option>Cusco</option><option value="Ica">Ica / Pisco</option><option>Piura</option><option>Pucallpa</option><option>Iquitos</option></select></label>
            <label className="agenda-field" hidden={touring}><span>{t.when}</span><select value={route.when} onChange={event => patch({ when: event.target.value, exactDate: '',month:'',period:event.target.value==='explore'?'':route.period })}>
              {['all', 'today', 'weekend', 'week', 'month', 'explore'].map(key => <option key={key} value={key}>{key === 'all' ? t.anytime : key === 'month' ? (es?'Este mes':'This month') : key === 'explore' ? t.undated : t[key]}</option>)}
            </select></label>
            <label className="agenda-field" hidden={touring}><span>{t.exactDate}</span><input type="date" min={today} value={route.exactDate}
              onChange={event => patch({ exactDate: event.target.value, month: event.target.value.slice(0, 7), when: 'all' })}/></label>
            <label className="agenda-field"><span>{t.audience}</span><select value={route.audience} onChange={event => patch({ audience: event.target.value })}>
              {['all', 'kids', 'adult', 'unknown'].map(key => <option key={key} value={key}>{key === 'all' ? t.anyAudience : t[key]}</option>)}
            </select></label>
            <label className="agenda-field"><span>{t.age}</span><input type="text" inputMode="numeric" pattern="[0-9]*" maxLength={3} value={route.age}
              placeholder={t.ageExample} aria-describedby="age-help"
              onChange={event => { const age = event.target.value; if (/^\d{0,3}$/.test(age) && Number(age) <= 120) patch({ age }, true); }}/></label>
            <label className="agenda-field"><span>{t.status}</span><select value={route.status} onChange={event => patch({ status: event.target.value })}>
              {statusKeys.map(key => <option key={key} value={key}>{key === 'all' ? t.anyStatus : t[key]}</option>)}
            </select></label>
            <label className="agenda-field"><span>{es?'Interés':'Interest'}</span><select value={route.interest} onChange={e=>patch({interest:e.target.value})}><option value="">{t.all}</option>{Object.entries(MACRO_NODE_BY_CATEGORY).map(([k,v],i)=><option key={k} value={k}>{es?v:['Music','Food','Culture','Lifestyle','Pets','Sports','Tourism'][i]}</option>)}</select></label>
            <label className="agenda-field"><span>{es?'Precio de entrada':'Starting price'}</span><select value={route.free?'1':route.limit} onChange={e=>patch({free:e.target.value==='1'?'1':'',limit:e.target.value==='1'?'':e.target.value})}><option value="">{t.all}</option><option value="1">{es?'Solo gratis':'Free only'}</option>
              {[20,30,50,100,150,200].map(n=><option key={n} value={n}>{es?'Hasta':'Up to'} S/ {n}</option>)}
            </select></label>
            <label className="agenda-field" hidden={touring}><span>{es?'Hora de inicio':'Start time'}</span><select value={route.period} onChange={e=>patch({period:e.target.value,when:route.when==='explore'?'all':route.when})}>
              <option value="">{t.all}</option><option value="morning">{es?'Antes de las 12':'Before noon'}</option><option value="afternoon">12:00 – 17:59</option><option value="night">{es?'Desde las 18':'From 18:00'}</option>
            </select></label>
            <button className="text-button clear-filters"  type="button" onClick={() => {setAllDay(true);update({ ...routeDefaults, view: route.view })}}>{t.clear}</button>
            <small className="filter-help" id="age-help">{t.ageHelp}</small>
          </div>
          </>}
          {inCalendar && <Calendar month={month} today={today} selected={route.exactDate} counts={counts} lang={lang} t={t}
            onMonth={(value, toToday) => patch({ month: value, exactDate: toToday ? today : '', ...(toToday ? { when: 'all' } : {}) })}
            onDay={day => patch({ exactDate: route.exactDate === day ? '' : day, month })}/>}
          {route.limit && <small className="price-note">{es?'Se usa la tarifa inicial anunciada. Incluye planes gratis y excluye precios sin confirmar.':'Includes free plans and published starting prices. Unknown prices are excluded.'}</small>}
          <div className="results-header">
            <label className="sort-plans">{es?'Ordenar por':'Sort by'}<select value={route.order} onChange={e=>patch({order:e.target.value})}><option value="">{es?'Fecha y hora':'Date and time'}</option><option value="price">{es?'Menor precio':'Lowest price'}</option></select></label>
            {touring&&<h2 className="trip-results">{route.topic?topics[route.topic][es?0:1]:es?'Todos los planes':'All experiences'}</h2>}
            <div className="mode-switch">
              <button aria-pressed={!compact} onClick={()=>{setCompact(false);saveStorage('compact',false)}}>{es?'Tarjetas':'Cards'}</button>
              <button aria-pressed={compact} onClick={()=>{setCompact(true);saveStorage('compact',true)}}>{es?'Lista':'List'}</button>
            </div>
            {!touring&&(!selected||selected===today)&&<label className="clock"><input type="checkbox" checked={!allDay} onChange={()=>setAllDay(!allDay)}/>{es?'Ocultar funciones ya iniciadas':'Hide past showtimes'}</label>}
            <p aria-live="polite"><strong>{shown.length}</strong> {shown.length === 1 ? t.plan : t.plans}{route.province && <span> · {route.province}{route.district && ' · '+route.district}</span>}
              {route.exactDate && <span> · {formatDay(route.exactDate, lang, { dateStyle: 'long' })}</span>}</p>
            {extras.length>0&&<a href="#visitas" className="text-button">{extras.length} {es?"visitas habituales":"regular visits"} ↓</a>}
            {route.exactDate && <button className="text-button" type="button" onClick={() => patch({ exactDate: '' })}>{t.clearDay} ×</button>}
          </div>
          {shown.length ? <div className={compact?'cards-grid compact':'cards-grid'}>{shown.map(({ item, day }) => <Card clock={clock} now={now} key={item.id} item={item} route={route} saved={favorites.includes(item.id)}
            date={day} lang={lang} t={t} onSave={save} onRoute={link}/>)}</div>
            : extras.length ? null : <div className="empty-state"><h3>{favoritesOnly && !favorites.length ? t.noSaved : t.noResults}</h3>
              {districtConcerts.length>0 && <a className="primary-button" href={routeHref({district:route.district,city:route.city,region:route.region,province:route.province,agenda:'concerts'})}>{es?'Ver conciertos en':'See concerts in'} {route.district} ({districtConcerts.length}) →</a>}
              <button className="text-button" onClick={()=>{setAllDay(true);update({...routeDefaults,view:route.view})}}>{t.clear}</button><p>{favoritesOnly && !favorites.length ? t.noSavedText : inCalendar ? t.noCalendar : t.noResultsText}</p></div>}
          {extras.length>0 && <section id="visitas" className="visits"><h2>{es?'Visitas con horario habitual':'Regular visiting hours'} · {extras.length}</h2>
            <p>{es?'Confirma horarios y cierres especiales antes de salir. Estas visitas se cuentan aparte.':'Check hours and closures before visiting. These are counted separately.'}</p>
            {extras.map(({id,title,price,scheduleNote,district})=><a key={id} href={routeHref({plan:id})} onClick={e=>link(e,{...route,plan:id})}><strong>{title} ↗</strong><span>{district} · {scheduleNote}</span><b>{priceOf({price},lang)}</b></a>)}
          </section>}
        </section>
      </>}
    </main>
    <aside className="rp-links container">
      <div><strong>{es?'Explora RelaxPerú':'Explore RelaxPerú'}</strong>
      {Object.entries(sections).map(([key,[title]],i)=><a key={key} href={'/'+key+'.html'}>{es?title:['Peru travel guide','Lima today','Free events','Lima concerts','Weekend plans','For kids','Sports','Visit Lima'][i]}</a>)}</div>
      <div><strong>{es?'Organizadores y marcas':'Organizers & brands'}</strong>
      <a href="/contacto.html?tipo=eventos">{es?'Publica tu evento':'Submit an event'}</a>
      <a href="/conocer-gente.html">{es?"Conocer gente y solteros":"Meet people and singles"}</a><a href="/operadores-turisticos.html">Tour operators</a><a href="/contacto.html?tipo=turismo">{es?'Propón una experiencia turística':'List a tour'}</a>
      <a href="/contacto.html?tipo=alianzas">{es?'Colabora con nosotros':'Partner with us'}</a>
      <a onClick={()=>countAction('publicidad')} href="/publicidad.html">{es?'Anúnciate con nosotros':'Advertise with us'}</a></div>
    </aside>
    <aside className="container" style={{paddingBlock:'1.5rem'}}><a className="outline-button" onClick={()=>countAction('publicidad')} href="/publicidad.html">{es?'¿Organizas un evento? Explora opciones de difusión':'Planning an event? Explore promotion options'}</a></aside>
    <footer className="site-footer"><div className="container footer-inner">
      <div><span className="footer-brand">relaxperú<span>.</span></span><p className="footer-links"><a href="/contacto.html">{t.contact}</a><a href="/terminos.html">{t.terms}</a><a href="/privacidad.html">{t.privacy}</a></p></div>
      <p>{t.legal}</p><span>© {Number(today.slice(0, 4))} RelaxPerú</span>
    </div></footer>
    {route.plan && <Detail related={related} selectedDay={selected} item={detail} saved={favorites.includes(route.plan)} lang={lang} t={t} today={today} now={now}
      onClose={closeDetail} onSave={save} onShare={share}/>}
    {toast && <div role="status" className="toast">{toast}</div>}
  </>;
}
