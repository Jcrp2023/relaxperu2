import React from 'react';
import { calendarDays, shiftMonth } from './agenda-view.js';

const weekdays = {
  es: ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'],
  en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
};

export default function Calendar({ month, today, selected, counts, lang, t, onMonth, onDay }) {
  const locale = lang === 'es' ? 'es-PE' : 'en-US';
  const formatMonth = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const formatDay = new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone: 'UTC' });
  const monthName = formatMonth.format(new Date(`${month}-01T12:00:00Z`));
  const currentMonth = today.slice(0, 7);

  return <section className="calendar-panel" aria-labelledby="calendar-month">
    <header className="calendar-top">
      <h3 id="calendar-month" aria-live="polite">{monthName}</h3>
      <div className="calendar-actions">
        <button type="button" className="outline-button" onClick={() => onMonth(currentMonth, true)}>{t.today}</button>
        <button type="button" className="outline-button calendar-arrow" aria-label={t.previousMonth}
          disabled={month <= currentMonth} onClick={() => onMonth(shiftMonth(month, -1))}>←</button>
        <button type="button" className="outline-button calendar-arrow" aria-label={t.nextMonth}
          onClick={() => onMonth(shiftMonth(month, 1))}>→</button>
      </div>
    </header>
    <div className="calendar-grid">
      {weekdays[lang].map(day => <span className="calendar-weekday" key={day}>{day}</span>)}
      {calendarDays(month).map(day => {
        if (!day.startsWith(month)) return <span className="calendar-blank" key={day} aria-hidden="true"/>;
        const count = counts.get(day) || 0;
        const label = formatDay.format(new Date(`${day}T12:00:00Z`));
        return <button type="button" className="calendar-day" key={day} aria-pressed={day === selected}
          aria-current={day === today ? 'date' : undefined} disabled={day < today}
          aria-label={`${label} · ${count} ${count === 1 ? t.plan : t.plans}`} onClick={() => onDay(day)}>
          <span>{Number(day.slice(8))}</span>
          {count > 0 && <span className="calendar-count" aria-hidden="true">{count}</span>}
        </button>;
      })}
    </div>
    <p className="calendar-note">{t.calendarHint}</p>
  </section>;
}
