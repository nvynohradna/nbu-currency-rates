import { useState, useEffect } from 'react';
import { fetchExchangeRates } from '../services/nbuApi';
import CurrencyTable from '../components/CurrencyTable';
import StatusMessage from '../components/StatusMessage';

function RatesPage() {
  const today = new Date().toISOString().split('T')[0];

  const [rates, setRates] = useState([]);
  const [selectedDate, setSelectedDate] = useState(today);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem('nbu_favorites');
    return saved ? JSON.parse(saved) : ['USD', 'EUR'];
  });


  useEffect(() => {
    localStorage.setItem('nbu_favorites', JSON.stringify(favorites));
  }, [favorites]);


  useEffect(() => {
    async function loadRates() {
      setLoading(true);
      setError('');
      try {
        const data = await fetchExchangeRates(selectedDate);
        setRates(data);
      } catch (err) {
        setError(err.message || 'Не вдалося завантажити курси валют.');
      } finally {
        setLoading(false);
      }
    }

    loadRates();
  }, [selectedDate]);

  const handleToggleFavorite = (currencyCode) => {
    setFavorites((prev) =>
      prev.includes(currencyCode)
        ? prev.filter((code) => code !== currencyCode)
        : [...prev, currencyCode]
    );
  };


  const filteredRates = rates.filter((item) => {
    const query = searchQuery.toLowerCase().trim();
    return (
      item.txt.toLowerCase().includes(query) ||
      item.cc.toLowerCase().includes(query)
    );
  });

  return (
    <section className="page">
      <h2>Офіційні курси валют НБУ</h2>

      <div className="controls-panel">
        {/* Пошук за назвою або кодом */}
        <div className="control-group">
          <label htmlFor="search">Пошук валюти:</label>
          <input
            id="search"
            type="text"
            placeholder="Наприклад: USD або Долар..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Вибір дати з атрибутом max={today}, щоб заборонити дати в майбутньому */}
        <div className="control-group">
          <label htmlFor="rate-date">Дата курсу:</label>
          <input
            id="rate-date"
            type="date"
            value={selectedDate}
            max={today}
            onChange={(e) => {
              if (e.target.value <= today) {
                setSelectedDate(e.target.value);
              }
            }}
          />
        </div>
      </div>

      <StatusMessage
        loading={loading}
        error={error}
        isEmpty={!loading && !error && filteredRates.length === 0}
        emptyText="За вашим запитом валют не знайдено."
      />

      {!loading && !error && filteredRates.length > 0 && (
        <CurrencyTable
          rates={filteredRates}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
        />
      )}
    </section>
  );
}

export default RatesPage;