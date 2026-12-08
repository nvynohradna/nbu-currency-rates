import { useEffect, useMemo, useState } from 'react';
import { fetchExchangeRates } from '../services/nbuApi';
import StatusMessage from '../components/StatusMessage';
import CurrencyTable from '../components/CurrencyTable';
import CustomDatePicker from '../components/CustomDatePicker';

function getLocalTodayString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function RatesPage({ favorites = [], onToggleFavorite }) {
  const today = useMemo(() => getLocalTodayString(), []);
  const [selectedDate, setSelectedDate] = useState(today);
  const [searchQuery, setSearchQuery] = useState('');
  const [rates, setRates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const safeFavorites = useMemo(
    () => (Array.isArray(favorites) ? favorites : []),
    [favorites]
  );

  const handleDateChange = (nextDate) => {
    if (!nextDate) {
      setSelectedDate(today);
      return;
    }
    setSelectedDate(nextDate > today ? today : nextDate);
  };

  const handleToggle = (code) => {
    if (!code || typeof onToggleFavorite !== 'function') return;
    onToggleFavorite(code);
  };

  useEffect(() => {
    let isCancelled = false;

    async function loadRates() {
      setLoading(true);
      setError('');

      try {
        const data = await fetchExchangeRates(selectedDate);
        if (!isCancelled) {
          setRates(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (!isCancelled) {
          setError(err?.message || 'Не вдалося завантажити курси валют');
          setRates([]);
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }

    loadRates();

    return () => {
      isCancelled = true;
    };
  }, [selectedDate]);

  const filteredAndSortedRates = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const safeRates = Array.isArray(rates) ? rates : [];

    const filtered = safeRates.filter((item) => {
      if (!query) return true;
      const nameMatch = item?.txt?.toLowerCase().includes(query);
      const codeMatch = item?.cc?.toLowerCase().includes(query);
      return Boolean(nameMatch || codeMatch);
    });

    return [...filtered].sort((a, b) => {
      const aFav = safeFavorites.includes(a?.cc);
      const bFav = safeFavorites.includes(b?.cc);
      if (aFav === bFav) {
        return (a?.txt || '').localeCompare(b?.txt || '', 'uk');
      }
      return aFav ? -1 : 1;
    });
  }, [rates, searchQuery, safeFavorites]);

  return (
    <section className="page">
      <h2>Офіційні курси валют НБУ</h2>

      <div className="controls-panel">
        <div className="control-group">
          <label htmlFor="currency-search">Пошук валюти:</label>
          <input
            id="currency-search"
            type="text"
            placeholder="Наприклад: USD або Долар..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="control-group">
          <div className="date-label-row">
            <label>Дата курсу:</label>
            {selectedDate !== today && (
              <button
                type="button"
                className="link-btn"
                onClick={() => setSelectedDate(today)}
              >
                Повернути сьогодні
              </button>
            )}
          </div>

          <CustomDatePicker
            value={selectedDate}
            maxDate={today}
            onChange={handleDateChange}
          />

          <span className="field-hint">
            Доступні курси до сьогоднішньої дати включно
          </span>
        </div>
      </div>

      {loading && <StatusMessage type="loading" message="Завантаження курсів валют..." />}

      {!loading && error && <StatusMessage type="error" message={`Помилка: ${error}`} />}

      {!loading && !error && filteredAndSortedRates.length === 0 && (
        <StatusMessage
          type="empty"
          message="За вашим запитом валют не знайдено."
        />
      )}

      {!loading && !error && filteredAndSortedRates.length > 0 && (
        <CurrencyTable
          rates={filteredAndSortedRates}
          favorites={safeFavorites}
          onToggleFavorite={handleToggle}
        />
      )}
    </section>
  );
}

export default RatesPage;