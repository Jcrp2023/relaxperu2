import {provinceOf,departmentOf,sameDistrict} from './places.js';
export const categories = ['all', 'shows', 'travel', 'food', 'culture', 'family', 'wellness', 'sports'];
export const MACRO_NODE_BY_CATEGORY = {
  "shows": "Música, Conciertos & Salsódromos",
  "food": "Gastronomía, Huariques, Catas & Viñedos",
  "culture": "Arte, Teatro, Cines & Cultura",
  "wellness": "Estilo de Vida, Solteros, K-Pop & Geek",
  "family": "Mascotas & Pet Friendly",
  "sports": "Deporte, Fitness & Running Clubs",
  "travel": "Turismo Regional, Naturaleza & Agendas Municipales"
};
export const cities = ['all', 'Lima', 'Cusco', 'Ica', 'Piura', 'Iquitos'];
export const agendaCategories = ['theater', 'concerts', 'fairs', 'trips', 'art', 'familyPlans', 'sports', 'outdoors'];

function normalized(value) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('es');
}

export function agendaCategory(item) {
  if(item.category==='sports'||item.tags?.includes('Deporte'))return 'sports';
  if (item.agendaCategory) return item.agendaCategory;
  const clues = normalized([item.title, ...(item.tags || [])].join(' '));
  if (/\bferias?\b/.test(clues)) return 'fairs';
  if (item.category === 'travel') return 'trips';
  if (item.category === 'culture' && /\b(teatro|comedia|obra|escenica|musical)\b/.test(clues)) return 'theater';
  if (item.category === 'shows') return 'concerts';
  return 'other';
}

export function editorialStatus(item) {
  if (item.status) return item.status;
  const label = normalized(item.confirmationLabel || '');
  if (label.startsWith('agotad') || item.tags?.includes('agotado')) return 'sold-out';
  if (label.startsWith('cancelad')) return 'cancelled';
  if (label.startsWith('por confirmar')) return 'pending';
  return item.kind === 'event' ? 'announced' : 'undated';
}

export function limaDate(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
}

function canonicalSourceUrl(url) {
  try {
    const parsed = new URL(url);
    parsed.hash = '';
    for (const key of [...parsed.searchParams.keys()]) {
      if (key.toLowerCase().startsWith('utm_')) parsed.searchParams.delete(key);
    }
    parsed.pathname = parsed.pathname.replace(/\/+$/, '') || '/';
    return parsed.toString();
  } catch { return ''; }
}

// Manual entries are loaded first, so their verified details win over importer copies.
export function dedupeActivities(items) {
  const ids = new Set();
  const urls = new Set();
  return items.filter(item => {
    const id = item?.id || '';
    const base = canonicalSourceUrl(item?.url || '');
    const url = base && item.slots ? base + '#' + id : base;
    if ((id && ids.has(id)) || (url && urls.has(url))) return false;
    if (id) ids.add(id);
    if (url) urls.add(url);
    return true;
  });
}

export function dateOfSession(session) { return session.slice(0, 10); }

export function datesFor(item) {
  if (item.sessions) return item.sessions.map(dateOfSession);
  if (item.dates) return item.dates;
  if (!item.startDate) return [];
  const days = [];
  const cursor = new Date(`${item.startDate}T12:00:00Z`);
  const end = new Date(`${item.endDate || item.startDate}T12:00:00Z`);
  while (cursor <= end && days.length < 32) {
    days.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return days;
}

export function upcomingSessions(item, now) {
  return (item.sessions || []).filter(session => Date.parse(session) > now.getTime());
}

function remainingDates(item, now) {
  return item.sessions && now ? upcomingSessions(item, now).map(dateOfSession) : datesFor(item);
}

export function upcomingDate(item, today, now) {
  return remainingDates(item, now).filter(date => date >= today).sort()[0] || '';
}

export function upcomingDays(item, today, now) {
  return [...new Set(remainingDates(item, now).filter(day => day >= today))];
}

export function dayOffset(day, offset) {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

export function dateWindow(when, today) {
  if (when === 'month') {
    const last = new Date(today+'T12:00:00Z');
    last.setUTCMonth(last.getUTCMonth()+1,0);
    return [today,last.toISOString().slice(0,10)];
  }
  if (when === 'today') return [today, today];
  if (when === 'week') return [today, dayOffset(today, 6)];
  if (when === 'weekend') {
    const weekday = new Date(`${today}T12:00:00Z`).getUTCDay();
    const saturday = dayOffset(today, weekday === 0 ? 0 : 6 - weekday);
    return [saturday, dayOffset(saturday, weekday === 0 ? 0 : 1)];
  }
  return [today, '9999-12-31'];
}

// Compare the lowest advertised tariff, never treating an unknown price as free.
export function startingPrice(item) {
  if (item.price==='Gratis') return 0;
  const match=/^(?:(?:Preventa )?desde\s+)?S\/\.?\s*((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?)(?![\d.,])/i.exec(item.price||'');
  return match ? Number(match[1].replaceAll(',','')) : Infinity;
}

export function regionOf(item) {
  return departmentOf(item);
}

// Narrow dates and slots together so the calendar, cards and ticket picker agree.
export function byPeriod(items,period,clock) {
  if (!period) return items;
  const matches=h=>period==='morning' ? h<'12:00' : period==='afternoon' ? h>='12:00' && h<'18:00' : h>='18:00';
  return items.flatMap(item=>{
    const sessions=item.sessions?.filter(s=>matches(s.slice(11,16)) && Date.parse(s)>=clock.getTime());
    const slots=Object.fromEntries(Object.entries(item.slots||{}).map(([day,hours])=>
      [day,hours.filter(h=>matches(h)&&Date.parse(day+'T'+h+':00-05:00')>=clock.getTime())]).filter(([,hours])=>hours.length));
    if (sessions ? !sessions.length : !Object.keys(slots).length) return [];
    return [{...item,slots,sessions,dates:sessions?undefined:Object.keys(slots)}];
  });
}

export function filterActivities(items, {
  province = '', region = '', limit = '', district = '', free = '', interest = '', search = '', city = 'all', category = 'all', agenda = 'all', when = 'all', exactDate = '',
  audience = 'all', age = '', status = 'all', favoritesOnly = false, favorites = []
}, today, now) {
  const needle = normalized(search.trim().replace(/^#/,''));
  const [start, end] = dateWindow(when, today);
  return items.filter(item => {
    if (region && normalized(regionOf(item))!==normalized(region)) return false;
    if (province && normalized(provinceOf(item))!==normalized(province)) return false;
    if (limit && startingPrice(item)>Number(limit)) return false;
    if (free && item.price !== 'Gratis') return false;
    if (district && !sameDistrict(item.district,district)) return false;
    if (interest && item.category !== interest && item.macroNode !== MACRO_NODE_BY_CATEGORY[interest]) return false;
    if (city !== 'all' && item.city !== city) return false;
    if (agenda !== 'all' && agendaCategory(item) !== agenda && !(agenda==='familyPlans' && (item.kids===true||item.title.startsWith('Día de parque en')))) return false;
    if (status !== 'all' && editorialStatus(item) !== status) return false;
    if (audience === 'kids' && item.kids !== true) return false;
    if (audience === 'adult' && !(item.minAge >= 18)) return false;
    if (audience === 'unknown' && Number.isInteger(item.minAge)) return false;
    if (age !== '' && (!Number.isInteger(item.minAge) || Number(age) < item.minAge || Number(age) > (item.maxAge ?? Infinity))) return false;
    if (category !== 'all') {
      const macroNode = MACRO_NODE_BY_CATEGORY[category];
      if (!macroNode || item.macroNode !== macroNode) return false;
    }
    if (favoritesOnly && !favorites.includes(item.id)) return false;
    const dates = remainingDates(item, now);
    if (item.sessions && now && !dates.length) return false;
    if (dates.length && !dates.some(date => date >= today)) return false;
    if (exactDate && (exactDate < today || !dates.includes(exactDate))) return false;
    if (['today', 'week', 'weekend', 'month'].includes(when) && !dates.some(date => date >= start && date <= end && (!exactDate || date === exactDate))) return false;
    if (when === 'explore' && (item.kind === 'event' || dates.length)) return false;
    if (needle && !normalized([item.title, item.titleEn, item.description, item.descriptionEn, item.city, regionOf(item), provinceOf(item), item.organizer, item.district, item.venue, item.source, item.ticketUrl?.split('/')[2], ...Object.values(item.sales || {}).map(url=>url.split('/')[2]), ...(item.tags || [])].join(' ')).includes(needle)) return false;
    return true;
  }).sort((a, b) => {
    const ad = upcomingDate(a, today, now) || '9999';
    const bd = upcomingDate(b, today, now) || '9999';
    return ad.localeCompare(bd) || a.title.localeCompare(b.title, 'es');
  });
}

export function safeSourceUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && ['www.citasrapidas.pe','event.marriott.com','dafo.cultura.pe','flsb.pe','britanico.edu.pe','perulandia.pe','exquisitoperu.com','chocomuseo.com','barrancobikes.com','pantanosdevilla.pe','mirabusperu.com','running4peru.com','x1platano.com','puroteatro.pe','eventbrite.com.au','limeo.pe','enlima.pe','calendario.net.pe','eventosenlima.com','miconcierto.pe','livefest.pe','infobae.com','peru.dldk.com','museolarco.org','museos.cultura.pe','maclima.pe','museopedrodeosma.org','museohn.unmsm.edu.pe','lum.cultura.pe','mallaventura.pe', 'rustica.pe', 'pucp.edu.pe', 'mali.pe', 'granteatronacional.pe', 'peru.travel', 'serpar.gob.pe', 'teleticket.com.pe', 'ticketmaster.pe', 'joinnus.com', 'plazanorte.pe', 'laplaza.com.pe', 'muniplibre.gob.pe', 'miraflores.gob.pe', 'apj.org.pe', 'eventos.bnp.gob.pe', 'gob.pe', 'vaope.com', 'aflima.org.pe', 'perumuchogusto.com', 'clubfelinoperuano.com', 'unadqtc.edu.pe', 'crespial.org', 'passline.com', 'rallycaminosdelinca.com', 'eventbrite.com', 'eventbrite.com.pe', 'freewalkingtoursperu.com', 'elcomercio.pe', 'cpl.org.pe', 'monumentalcallao.com', 'municallao.gob.pe', 'visitalima.pe', 'vamoseventos.com'].some(domain => parsed.hostname === domain || parsed.hostname.endsWith(`.${domain}`));
  } catch { return false; }
}

export function safePosterUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && [
      'cdn.teleticket.com.pe', 'granteatronacional.pe', 'mali.pe', 'plazanorte.pe', 'laplaza.com.pe', 'cdn-r2.vaope.com', 'static.vaope.com'
    ].some(domain => parsed.hostname === domain || parsed.hostname.endsWith(`.${domain}`));
  } catch { return false; }
}

