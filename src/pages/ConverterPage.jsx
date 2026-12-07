import { useState, useEffect } from 'react';
import { fetchExchangeRates } from '../services/nbuApi';
import StatusMessage from '../components/StatusMessage';

function ConverterPage() {
  const [rates, setRates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const [amount, setAmount] = useState('100');
  const [selectedCurrency, setSelectedCurrency] = useState('USD');
  const [direction, setDirection] = useState('UAH_TO_FOREIGN');
  const [validationError, setValidationError] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    async function loadTodayRates() {
      setLoading(true);
      try {
        const data = await fetchExchangeRates();
        setRates(data);
      } catch (err) {
        setApiError(err.message || 'Помилка завантаження курсів для конвертера.');
      } finally {
        setLoading(false);
      }
    }
    loadTodayRates();
  }, []);

  const validateAmount = (value) => {
    if (value.trim() === '') {
      return 'Введіть суму для конвертації.';
    }
    const num = Number(value);
    if (Number.isNaN(num)) {
      return 'Сума має бути числом.';
    }
    if (num <= 0) {
      return 'Сума повинна бути більшою за 0.';
    }
    if (num > 1000000000) {
      return 'Сума занадто велика.';
    }
    return '';
  };

  const handleConvert = (e) => {
    e.preventDefault();

    const errorMsg = validateAmount(amount);
    setValidationError(errorMsg);

    if (errorMsg) {
      setResult(null);
      return;
    }

    const currencyObj = rates.find((item) => item.cc === selectedCurrency);
    if (!currencyObj) return;

    const numericAmount = Number(amount);
    let convertedValue = 0;

    if (direction === 'UAH_TO_FOREIGN') {
      convertedValue = numericAmount / currencyObj.rate;
    } else {
      convertedValue = numericAmount * currencyObj.rate;
    }

    setResult({
      fromAmount: numericAmount,
      fromCode: direction === 'UAH_TO_FOREIGN' ? 'UAH' : currencyObj.cc,
      toAmount: convertedValue,
      toCode: direction === 'UAH_TO_FOREIGN' ? currencyObj.cc : 'UAH',
      rate: currencyObj.rate,
    });
  };


  const handleSwapDirection = () => {
    setDirection((prev) =>
      prev === 'UAH_TO_FOREIGN' ? 'FOREIGN_TO_UAH' : 'UAH_TO_FOREIGN'
    );
    setResult(null);
  };

  return (
    <section className="page">
      <h2>Конвертер валют</h2>

      <StatusMessage loading={loading} error={apiError} isEmpty={false} />

      {!loading && !apiError && rates.length > 0 && (
        <form className="converter-form" onSubmit={handleConvert} noValidate>
          <div className="form-row">
            <label htmlFor="amount-input">Сума:</label>
            <input
              id="amount-input"
              type="number"
              step="any"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                if (validationError) setValidationError(validateAmount(e.target.value));
              }}
              placeholder="Введіть суму"
            />
            {/* Повідомлення про помилку валідації */}
            {validationError && <span className="field-error">{validationError}</span>}
          </div>

          <div className="form-row">
            <label htmlFor="currency-select">Оберіть валюту:</label>
            <select
              id="currency-select"
              value={selectedCurrency}
              onChange={(e) => {
                setSelectedCurrency(e.target.value);
                setResult(null);
              }}
            >
              {rates.map((item) => (
                <option key={item.r030} value={item.cc}>
                  {item.cc} — {item.txt} ({item.rate.toFixed(2)} грн)
                </option>
              ))}
            </select>
          </div>

          <div className="form-row direction-row">
            <span>
              Напрямок:{' '}
              <strong>
                {direction === 'UAH_TO_FOREIGN'
                  ? `Гривня (UAH) → ${selectedCurrency}`
                  : `${selectedCurrency} → Гривня (UAH)`}
              </strong>
            </span>
            <button type="button" className="btn-secondary" onClick={handleSwapDirection}>
              ⇄ Змінити напрямок
            </button>
          </div>

          <button type="submit" className="btn-primary">
            Розрахувати
          </button>

          {result && (
            <div className="converter-result">
              <p>
                {result.fromAmount.toFixed(2)} {result.fromCode} ={' '}
                <strong>
                  {result.toAmount.toFixed(2)} {result.toCode}
                </strong>
              </p>
              <small>Офіційний курс НБУ: 1 {selectedCurrency} = {result.rate} UAH</small>
            </div>
          )}
        </form>
      )}
    </section>
  );
}

export default ConverterPage;