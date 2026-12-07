import { useState, useEffect } from 'react';
import { fetchExchangeRates, fetchCurrencyHistory } from '../services/nbuApi';
import HistoryChart from '../components/HistoryChart';
import StatusMessage from '../components/StatusMessage';

function HistoryPage() {
  const today = new Date().toISOString().split('T')[0];


  const weekAgoDate = new Date();
  weekAgoDate.setDate(weekAgoDate.getDate() - 6);
  const defaultStart = weekAgoDate.toISOString().split('T')[0];

  const [currencies, setCurrencies] = useState([]);
  const [selectedCurrency, setSelectedCurrency] = useState('USD');
  const [startDate, setStartDate] = useState(defaultStart);
  const [endDate, setEndDate] = useState(today);

  const [historyData, setHistoryData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');


  useEffect(() => {
    async function loadCurrenciesList() {
      try {
        const data = await fetchExchangeRates();
        setCurrencies(data);
      } catch (err) {
        console.error(err);
      }
    }
    loadCurrenciesList();
  }, []);

  const handleLoadHistory = async (e) => {
    if (e) e.preventDefault();

    if (startDate > endDate) {
      setError('Початкова дата не може бути більшою за кінцеву.');
      return;
    }

    const diffDays = (new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24);
    if (diffDays > 31) {
      setError('Будь ласка, оберіть період не більше 31 дня.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const data = await fetchCurrencyHistory(selectedCurrency, startDate, endDate);
      setHistoryData(data);
    } catch (err) {
      setError(err.message || 'Не вдалося отримати історію курсу.');
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    handleLoadHistory();
  }, []);

  return (
    <section className="page">
      <h2>Зміна курсу валюти за період</h2>

      <form className="controls-panel" onSubmit={handleLoadHistory}>
        <div className="control-group">
          <label htmlFor="hist-currency">Валюта:</label>
          <select
            id="hist-currency"
            value={selectedCurrency}
            onChange={(e) => setSelectedCurrency(e.target.value)}
          >
            {currencies.length > 0 ? (
              currencies.map((c) => (
                <option key={c.r030} value={c.cc}>
                  {c.cc} — {c.txt}
                </option>
              ))
            ) : (
              <option value="USD">USD — Долар США</option>
            )}
          </select>
        </div>

        <div className="control-group">
          <label htmlFor="start-date">Від:</label>
          <input
            id="start-date"
            type="date"
            value={startDate}
            max={today}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>

        <div className="control-group">
          <label htmlFor="end-date">До:</label>
          <input
            id="end-date"
            type="date"
            value={endDate}
            max={today}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>

        <div className="control-group btn-align">
          <button type="submit" className="btn-primary">
            Показати динаміку
          </button>
        </div>
      </form>

      <StatusMessage
        loading={loading}
        error={error}
        isEmpty={!loading && !error && historyData.length === 0}
        emptyText="За обраний період даних не знайдено."
      />

      {!loading && !error && historyData.length > 0 && (
        <HistoryChart historyData={historyData} />
      )}
    </section>
  );
}

export default HistoryPage;