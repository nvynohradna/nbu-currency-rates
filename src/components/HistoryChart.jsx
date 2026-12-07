function HistoryChart({ historyData }) {
  const rateValues = historyData.map((item) => item.rate);
  const minRate = Math.min(...rateValues);
  const maxRate = Math.max(...rateValues);

  return (
    <div className="history-results">
      {/* Блок зі статистикою мінімуму та максимуму */}
      <div className="stats-cards">
        <div className="stat-card">
          <span>Мінімум за період:</span>
          <strong>{minRate.toFixed(4)} грн</strong>
        </div>
        <div className="stat-card">
          <span>Максимум за період:</span>
          <strong>{maxRate.toFixed(4)} грн</strong>
        </div>
      </div>

      {/* Простий стовпчастий графік на чистому CSS */}
      <h3>Візуальна динаміка курсу</h3>
      <div className="simple-chart">
        {historyData.map((item) => {
          const range = maxRate - minRate;
          const heightPercent = range === 0 ? 60 : 20 + ((item.rate - minRate) / range) * 80;

          return (
            <div key={item.exchangedate} className="chart-bar-group">
              <span className="bar-value">{item.rate.toFixed(2)}</span>
              <div
                className="chart-bar"
                style={{ height: `${heightPercent}%` }}
                title={`${item.exchangedate}: ${item.rate} грн`}
              ></div>
              <span className="bar-date">{item.exchangedate.slice(0, 5)}</span>
            </div>
          );
        })}
      </div>

      {/* Таблиця по днях */}
      <h3>Детальна таблиця за період</h3>
      <table className="currency-table">
        <thead>
          <tr>
            <th>Дата</th>
            <th>Валюта</th>
            <th>Курс (UAH)</th>
          </tr>
        </thead>
        <tbody>
          {historyData.map((item) => (
            <tr key={item.exchangedate}>
              <td>{item.exchangedate}</td>
              <td>{item.txt} ({item.cc})</td>
              <td>{item.rate.toFixed(4)} грн</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default HistoryChart;