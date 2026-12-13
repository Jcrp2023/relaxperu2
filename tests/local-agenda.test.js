import test from 'node:test';
import assert from 'node:assert/strict';
import { localAgenda } from '../src/data/local-agenda.js';
import { sources } from '../src/data/sources.js';
import { editorialStatus, filterActivities, safeSourceUrl } from '../src/catalog.js';
import { calendarCounts, calendarDays, readRoute, routeDefaults, routeHref, shiftMonth } from '../src/agenda-view.js';

const today = '2026-11-11';
const now = new Date('2026-11-11T13:00:00-05:00');
const match = filters => filterActivities(localAgenda, filters, today, now).map(item => item.id);

test('Category, place, children and age can be combined without assuming unknown age limits', () => {
  const filters = { agenda: 'concerts', city: 'Callao', audience: 'kids' };
  assert.deepEqual(match({ ...filters, age: '5' }), ['gala-campeones-callao-nov-2026']);
  assert.deepEqual(match({ ...filters, age: '4' }), []);
  assert.deepEqual(match({ audience: 'adult' }), ['buraco-barranco-nov-2026']);
  assert.ok(!match({ audience: 'kids' }).includes('martin-garrix-lima-dic-2026'));
});

test('Pending announcements and sold out tickets retain different states', () => {
  assert.deepEqual(match({ agenda: 'fairs', status: 'pending' }), ['feria-tecnologica-ate-dic-2026']);
  assert.ok(!match({ agenda: 'fairs', status: 'announced' }).includes('feria-tecnologica-ate-dic-2026'));
  assert.equal(editorialStatus({ kind: 'event', confirmationLabel: 'Agotado' }), 'sold-out');
});

test('Weekend and exact-date filters match real sessions and never give undated tours a date', () => {
  assert.deepEqual(match({ agenda: 'theater', when: 'weekend' }), ['ricitos-oro-arlequin-nov-2026']);
  assert.deepEqual(match({ agenda: 'theater', when: 'weekend', exactDate: '2026-11-12' }), []);
  assert.deepEqual(match({ agenda: 'trips', exactDate: '2026-11-14' }), []);
  assert.deepEqual(match({ agenda: 'trips', city: 'Callao', when: 'explore', search: 'patrimonio' }).sort(),
    ['guia-turismo-callao', 'tour-monumental-callao']);
  assert.deepEqual(match({ search: 'tecnologica' }), ['feria-tecnologica-ate-dic-2026']);
});

test('Calendar handles month boundaries, multiple shows per day and filtered dates', () => {
  assert.equal(shiftMonth('2026-12', 1), '2027-01');
  assert.equal(calendarDays('2026-11')[0], '2026-10-26');
  assert.ok(calendarDays('2028-02').includes('2028-02-29'));
  const counts = calendarCounts(localAgenda, today, now, 'weekend');
  assert.equal(counts.get('2026-11-14'), 2);
  assert.equal(counts.get('2026-11-12'), undefined);
  const fair = localAgenda.find(item => item.id === 'feria-libro-ricardo-palma-2026');
  const repeated = { ...fair, sessions: ['2026-12-05T12:00:00-05:00', '2026-12-05T15:00:00-05:00'] };
  assert.equal(calendarCounts([repeated], today, now).get('2026-12-05'), 1);
  assert.equal(calendarCounts([fair], today, now).get('2026-12-09'), 1);
});

test('Public site routes preserve filter state and existing plan links', () => {
  const route = { ...routeDefaults, view: 'calendario', agenda: 'concerts', city: 'Callao', audience: 'kids',
    month: '2026-11', age: '8', exactDate: '2026-11-27', plan: 'gala-campeones-callao-nov-2026' };
  assert.deepEqual(readRoute(routeHref(route).slice(1)), route);
  assert.equal(readRoute('?plan=annie-surco-2026').plan, 'annie-surco-2026');
  assert.deepEqual(readRoute('?fecha=2026-02-30&mes=2026-13&vista=bad&edad=-4&ciudad=Inexistente'), routeDefaults);
  assert.equal(routeHref(routeDefaults), '/');
});

test('Editorial links are allowed and all requested sources appear in the directory', () => {
  for (const name of ['Teleticket', 'Ticketmaster', 'Joinnus', 'Eventbrite', 'Vamos Perú', 'Free Walking Tours Peru']) {
    assert.ok(sources.some(source => source.name.startsWith(name)), name);
  }
  assert.ok(sources.every(source => safeSourceUrl(source.url)));
  assert.ok(localAgenda.every(item => safeSourceUrl(item.url) && (!item.referenceUrl || safeSourceUrl(item.referenceUrl))));
  assert.equal(localAgenda.length, new Set(localAgenda.map(item => item.id)).size);
});
