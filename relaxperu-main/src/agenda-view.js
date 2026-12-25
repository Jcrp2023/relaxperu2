import {topics} from './tourism.js';
import { agendaCategories, dateWindow, dayOffset, upcomingDays } from './catalog.js';

export const routeDefaults = {
  limit:'', period:'', order:'', province:'', region:'', topic:'', free:'', interest:'', district:'', view: 'agenda', agenda: 'all', city: 'all', when: 'all', exactDate: '',
  audience: 'all', age: '', status: 'all', search: '', month: '', plan: ''
};

const allowed = {
  limit:['20','30','50','100','150','200'], order:['price'], free:['1'],
  period:['morning','afternoon','night'],
  topic:Object.keys(topics), view: ['turistas','agenda', 'calendario', 'guardados', 'fuentes'],
  agenda: ['all', ...agendaCategories, 'other'],
  city: ['all', 'Lima', 'Callao', 'Abancay', 'Cabana', 'Carhuaz', 'Cañete', 'Chavín de Huántar', 'Chiclayo', 'Huancavelica', 'Huaral', 'Huaraz', 'Huarochirí', 'Lambayeque', 'Oyón', 'Recuay', 'Tarma', 'Tumbes', 'Trujillo', 'Tarapoto', 'Tacna', 'Puno', 'Otuzco', 'Mollendo', 'Juliaca', 'Huancayo', 'Concepción', 'Chimbote', 'Ayacucho', 'Arequipa', 'Cusco', 'Ica', 'Piura', 'Pucallpa', 'Iquitos'],
  when: ['all', 'today', 'month', 'week', 'weekend', 'explore'],
  audience: ['all', 'kids', 'adult', 'unknown'],
  status: ['all', 'announced', 'pending', 'sold-out', 'cancelled', 'undated']
};
const params = {
  limit:'hasta',period:'franja',order:'orden',province:'provincia',region:'region',topic:'ruta', free:'gratis', interest:'tema', district:'distrito', view: 'vista', agenda: 'categoria', city: 'ciudad', when: 'cuando', exactDate: 'fecha',
  audience: 'publico', age: 'edad', status: 'estado', search: 'q', month: 'mes', plan: 'plan'
};

function validDay(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function readRoute(query) {
  const values = new URLSearchParams(query);
  const route = { ...routeDefaults };
  for (const [key, name] of Object.entries(params)) {
    const value = values.get(name);
    if (!value || (allowed[key] && !allowed[key].includes(value))) continue;
    if (key === 'exactDate' && !validDay(value)) continue;
    if (key === 'month' && !validDay(`${value}-01`)) continue;
    if (key === 'age' && (!/^\d{1,3}$/.test(value) || Number(value) > 120)) continue;
    route[key] = value.slice(0, 160);
  }
  return route;
}

export function routeHref(route, hash = '') {
  const values = new URLSearchParams();
  for (const [key, name] of Object.entries(params)) {
    if (route[key] && route[key] !== routeDefaults[key]) values.set(name, route[key]);
  }
  return `/${values.size ? `?${values}` : ''}${hash}`;
}

export function shiftMonth(month, offset) {
  const date = new Date(`${month}-01T12:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + offset);
  return date.toISOString().slice(0, 7);
}

export function calendarDays(month) {
  const first = `${month}-01`;
  const weekday = new Date(`${first}T12:00:00Z`).getUTCDay();
  const leading = (weekday + 6) % 7;
  const last = dayOffset(`${shiftMonth(month, 1)}-01`, -1);
  const cells = Math.ceil((leading + Number(last.slice(8))) / 7) * 7;
  return Array.from({ length: cells }, (_, index) => dayOffset(first, index - leading));
}

export function visibleDays(item, today, now, when) {
  const [start, end] = dateWindow(when, today);
  return upcomingDays(item, today, now).filter(day => day >= start && day <= end).sort();
}

export function calendarCounts(items, today, now, when) {
  const counts = new Map();
  for (const item of items) {
    for (const day of visibleDays(item, today, now, when)) {
      const count = counts.get(day) || 0;
      counts.set(day, count + 1);
    }
  }
  return counts;
}
