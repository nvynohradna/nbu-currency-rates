import { useEffect, useMemo, useState } from 'react';
import { fetchCurrencyHistory } from '../services/nbuApi';
import CustomDatePicker from '../components/CustomDatePicker';
import StatusMessage from '../components/StatusMessage';

const CURRENCY_OPTIONS = [
  { code: 'USD', label: 'USD — Долар США' },
  { code: 'EUR', label: 'EUR — Євро' },
  { code: 'GBP', label: 'GBP — Фунт стерлінгів' },
  { code: 'PLN', label: 'PLN — Польський злотий' },
  { code: 'CHF', label: 'CHF — Швейцарський франк' },
  { code: 'CZK', label: 'CZK — Чеська крона' },
];

function formatLocalDate(dateObj) {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getDaysAgoString(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return formatLocalDate(d);
}

function HistoryPage() {
  const today = useMemo(() => getDaysAgoString(0), []);
  const defaultStart = useMemo(() => getDaysAgoString(7), []);

  const [valcode, setValcode] = useState('USD');
  const [startDate, setStartDate] = useState(defaultStart);
  const [endDate, setEndDate] = useState(today);
  const [historyData, setHistoryData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleStartDateChange = (nextStart) => {
    if (!nextStart) return;
    const clampedStart = nextStart > today ? today : nextStart;
    setStartDate(clampedStart);
    if (clampedStart > endDate) {
      setEndDate(clampedStart);
    }
  };

  const handleEndDateChange = (nextEnd) => {
    if (!nextEnd) return;
    const clampedEnd = nextEnd > today ? today : nextEnd;
    setEndDate(clampedEnd);
    if (clampedEnd < startDate) {
      setStartDate(clampedEnd);
    }
  };

  const loadHistory = async () => {
    setLoading(true);
    setError('');

    try {
      const data = await fetchCurrencyHistory(valcode, startDate, endDate);
      setHistoryData(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Не вдалося завантажити динаміку курсу');
      setHistoryData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    loadHistory();
  };

  const stats = useMemo(() => {
    if (!historyData.length) return null;
    const rates = historyData
      .map((item) => Number(item.rate))
      .filter((n) => !Number.isNaN(n));
    if (!rates.length) return null;

    return {
      min: Math.min(...rates),
      max: Math.max(...rates),
    };
  }, [historyData]);

  return (
    <section className="page">
      <h2>Зміна курсу валюти за період</h2>

      <form className="controls-panel history-controls" onSubmit={handleSubmit}>
        <div className="control-group">
          <label htmlFor="history-currency">Валюта:</label>
          <select
            id="history-currency"
            value={valcode}
            onChange={(e) => setValcode(e.target.value)}
          >
            {CURRENCY_OPTIONS.map((opt) => (
              <option key={opt.code} value={opt.code}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="control-group">
          <label>Від:</label>
          <CustomDatePicker
            value={startDate}
            maxDate={today}
            onChange={handleStartDateChange}
          />
        </div>

        <div className="control-group">
          <label>До:</label>
          <CustomDatePicker
            value={endDate}
            maxDate={today}
            onChange={handleEndDateChange}
          />
        </div>

        <div className="control-group history-submit-group">
          <button type="submit" className="primary-btn">
            Показати динаміку
          </button>
        </div>
      </form>

      {loading && <StatusMessage type="loading" message="Завантаження динаміки..." />}

      {!loading && error && <StatusMessage type="error" message={`Помилка: ${error}`} />}

      {!loading && !error && stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-label">Мінімум за період:</span>
            <strong className="stat-value">{stats.min.toFixed(4)} грн</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Максимум за період:</span>
            <strong className="stat-value">{stats.max.toFixed(4)} грн</strong>
          </div>
        </div>
      )}
    </section>
  );
}

export default HistoryPage;