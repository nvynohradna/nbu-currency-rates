import { useEffect, useMemo, useState } from 'react';
import { getRatesByDate } from '../services/nbuApi';
import StatusMessage from '../components/StatusMessage';
import CurrencyTable from '../components/CurrencyTable';

function getLocalTodayString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function RatesPage({ favorites, onToggleFavorite }) {
  const today = useMemo(() => getLocalTodayString(), []);
  const [selectedDate, setSelectedDate] = useState(today);
  const [searchQuery, setSearchQuery] = useState('');
  const [rates, setRates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleDateChange = (e) => {
    const value = e.target.value;
    if (!value) {
      setSelectedDate(today);
      return;
    }
    setSelectedDate(value > today ? today : value);
  };

  useEffect(() => {
    let isCancelled = false;

    async function loadRates() {
      setLoading(true);
      setError('');

      try {
        const data = await getRatesByDate(selectedDate);
        if (!isCancelled) {
          setRates(data);
        }
      } catch (err) {
        if (!isCancelled) {
          setError(err.message || 'Не вдалося завантажити курси валют');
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

    const filtered = rates.filter((item) => {
      if (!query) return true;
      const nameMatch = item.txt?.toLowerCase().includes(query);
      const codeMatch = item.cc?.toLowerCase().includes(query);
      return nameMatch || codeMatch;
    });

    return [...filtered].sort((a, b) => {
      const aFav = favorites.includes(a.cc);
      const bFav = favorites.includes(b.cc);
      if (aFav === bFav) {
        return a.txt.localeCompare(b.txt, 'uk');
      }
      return aFav ? -1 : 1;
    });
  }, [rates, searchQuery, favorites]);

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
            <label htmlFor="rate-date">Дата курсу:</label>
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
          <input
            id="rate-date"
            type="date"
            value={selectedDate}
            max={today}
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
          favorites={favorites}
          onToggleFavorite={onToggleFavorite}
        />
      )}
    </section>
  );
}

export default RatesPage;