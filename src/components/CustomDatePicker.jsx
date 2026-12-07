import { useEffect, useMemo, useRef, useState } from 'react';

const MONTHS_UK = [
  'Січень',
  'Лютий',
  'Березень',
  'Квітень',
  'Травень',
  'Червень',
  'Липень',
  'Серпень',
  'Вересень',
  'Жовтень',
  'Листопад',
  'Грудень',
];

const WEEKDAYS_UK = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];

function parseIsoDate(isoStr) {
  if (!isoStr) return null;
  const [y, m, d] = isoStr.split('-').map(Number);
  if (!y || !m || !d) return null;
  return { year: y, month: m - 1, day: d };
}

function toIsoDate(year, monthIndex, day) {
  const mm = String(monthIndex + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

function formatDisplayDate(isoStr) {
  const parsed = parseIsoDate(isoStr);
  if (!parsed) return '';
  const dd = String(parsed.day).padStart(2, '0');
  const mm = String(parsed.month + 1).padStart(2, '0');
  return `${dd}.${mm}.${parsed.year}`;
}

function CustomDatePicker({ value, maxDate, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);

  const selectedParsed = useMemo(() => parseIsoDate(value), [value]);
  const maxParsed = useMemo(() => parseIsoDate(maxDate), [maxDate]);

  const [viewYear, setViewYear] = useState(
    selectedParsed?.year ?? new Date().getFullYear()
  );
  const [viewMonth, setViewMonth] = useState(
    selectedParsed?.month ?? new Date().getMonth()
  );

  useEffect(() => {
    if (selectedParsed) {
      setViewYear(selectedParsed.year);
      setViewMonth(selectedParsed.month);
    }
  }, [selectedParsed]);

  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [isOpen]);

  const years = useMemo(() => {
    const endYear = maxParsed?.year ?? new Date().getFullYear();
    const startYear = 2015;
    const list = [];
    for (let y = endYear; y >= startYear; y--) {
      list.push(y);
    }
    return list;
  }, [maxParsed]);

  const calendarCells = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
    const startWeekday = (firstDayOfMonth.getDay() + 6) % 7;
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const cells = [];
    for (let i = 0; i < startWeekday; i++) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push(day);
    }
    return cells;
  }, [viewYear, viewMonth]);

  const isDayDisabled = (day) => {
    if (!day || !maxDate) return false;
    const candidateIso = toIsoDate(viewYear, viewMonth, day);
    return candidateIso > maxDate;
  };

  const isMonthDisabled = (monthIndex) => {
    if (!maxParsed) return false;
    if (viewYear > maxParsed.year) return true;
    if (viewYear === maxParsed.year && monthIndex > maxParsed.month) return true;
    return false;
  };

  const handleSelectDay = (day) => {
    if (!day || isDayDisabled(day)) return;
    onChange(toIsoDate(viewYear, viewMonth, day));
    setIsOpen(false);
  };

  const handleYearChange = (e) => {
    const nextYear = Number(e.target.value);
    setViewYear(nextYear);
    if (maxParsed && nextYear === maxParsed.year && viewMonth > maxParsed.month) {
      setViewMonth(maxParsed.month);
    }
  };

  return (
    <div className="custom-datepicker" ref={wrapperRef}>
      <button
        type="button"
        className="datepicker-trigger"
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen((prev) => !prev);
        }}
      >
        <span>{formatDisplayDate(value) || 'Оберіть дату'}</span>
        <span className="datepicker-icon">{isOpen ? '▲' : '▼'}</span>
      </button>

      {isOpen && (
        <div
          className="datepicker-popover"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="datepicker-top">
            <select
              aria-label="Місяць"
              value={viewMonth}
              onChange={(e) => setViewMonth(Number(e.target.value))}
              className="datepicker-select"
            >
              {MONTHS_UK.map((monthName, idx) => (
                <option
                  key={monthName}
                  value={idx}
                  disabled={isMonthDisabled(idx)}
                >
                  {monthName}
                </option>
              ))}
            </select>

            <select
              aria-label="Рік"
              value={viewYear}
              onChange={handleYearChange}
              className="datepicker-select"
            >
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <div className="datepicker-weekdays">
            {WEEKDAYS_UK.map((wd) => (
              <div key={wd} className="datepicker-weekday">
                {wd}
              </div>
            ))}
          </div>

          <div className="datepicker-grid">
            {calendarCells.map((day, idx) => {
              if (!day) {
                return <div key={`empty-${idx}`} className="datepicker-empty" />;
              }

              const iso = toIsoDate(viewYear, viewMonth, day);
              const isSelected = iso === value;
              const disabled = isDayDisabled(day);

              return (
                <button
                  key={iso}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleSelectDay(day)}
                  className={[
                    'datepicker-day',
                    isSelected ? 'selected' : '',
                    disabled ? 'disabled' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default CustomDatePicker;