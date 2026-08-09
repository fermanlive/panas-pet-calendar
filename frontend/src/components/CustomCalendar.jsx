import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const DAY_NAMES = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const MONTH_NAMES = [
  'Enero','Febrero','Marzo','Abril','Mayo','Junio',
  'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'
];

/**
 * Custom month-view calendar.
 * @param {object[]} events - Array of { date: 'YYYY-MM-DD', type: string }
 * @param {function} onDayClick - Called with (date: 'YYYY-MM-DD', events[])
 * @param {string} accent - 'pets' | 'cars'
 */
export default function CustomCalendar({ events = [], onDayClick, accent = 'pets' }) {
  const today = new Date();
  const [current, setCurrent] = useState({
    year: today.getFullYear(),
    month: today.getMonth(),
  });

  const { year, month } = current;

  const prevMonth = () => {
    setCurrent(c =>
      c.month === 0
        ? { year: c.year - 1, month: 11 }
        : { year: c.year, month: c.month - 1 }
    );
  };

  const nextMonth = () => {
    setCurrent(c =>
      c.month === 11
        ? { year: c.year + 1, month: 0 }
        : { year: c.year, month: c.month + 1 }
    );
  };

  // Build calendar grid
  const firstDay = new Date(year, month, 1).getDay(); // 0=Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Index events by date string
  const eventMap = {};
  events.forEach(ev => {
    if (!eventMap[ev.date]) eventMap[ev.date] = [];
    eventMap[ev.date].push(ev);
  });

  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const todayClass = accent === 'cars' ? 'today-cars' : 'today';

  const cells = [];
  // Empty cells before first day
  for (let i = 0; i < firstDay; i++) {
    cells.push(<div key={`e-${i}`} className="calendar-day empty" />);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const dayEvents = eventMap[dateStr] || [];
    const isToday = dateStr === todayStr;

    // Get unique types for dots (max 5)
    const dotTypes = [...new Set(dayEvents.map(e => e.type))].slice(0, 5);

    cells.push(
      <div
        key={dateStr}
        className={`calendar-day ${isToday ? todayClass : ''}`}
        onClick={() => dayEvents.length > 0 && onDayClick?.(dateStr, dayEvents)}
        title={dayEvents.length > 0 ? `${dayEvents.length} evento(s)` : ''}
      >
        <span className="day-num">{d}</span>
        {dotTypes.length > 0 && (
          <div className="day-dots">
            {dotTypes.map(type => (
              <div key={type} className={`day-dot dot-${type}`} />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="calendar-wrapper">
      <div className="calendar-header">
        <button
          className="btn-icon"
          onClick={prevMonth}
          aria-label="Mes anterior"
        >
          <ChevronLeft size={16} />
        </button>
        <span className="calendar-title">
          {MONTH_NAMES[month]} {year}
        </span>
        <button
          className="btn-icon"
          onClick={nextMonth}
          aria-label="Mes siguiente"
        >
          <ChevronRight size={16} />
        </button>
      </div>
      <div className="calendar-grid">
        {DAY_NAMES.map(d => (
          <div key={d} className="calendar-day-name">{d}</div>
        ))}
        {cells}
      </div>
    </div>
  );
}
