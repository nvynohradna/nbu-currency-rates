function CurrencyTable({ rates, favorites, onToggleFavorite }) {

  const sortedRates = [...rates].sort((a, b) => {
    const aFav = favorites.includes(a.cc);
    const bFav = favorites.includes(b.cc);
    if (aFav && !bFav) return -1;
    if (!aFav && bFav) return 1;
    return 0;
  });

  return (
    <div className="table-wrapper">
      <table className="currency-table">
        <thead>
          <tr>
            <th>Обране</th>
            <th>Код</th>
            <th>Назва валюти</th>
            <th>Офіційний курс (UAH)</th>
            <th>Дата</th>
          </tr>
        </thead>
        <tbody>
          {sortedRates.map((item) => {
            const isFav = favorites.includes(item.cc);
            return (
              <tr key={item.r030} className={isFav ? 'favorite-row' : ''}>
                <td>
                  <button
                    type="button"
                    className={`fav-btn ${isFav ? 'active' : ''}`}
                    onClick={() => onToggleFavorite(item.cc)}
                    title={isFav ? 'Прибрати з обраного' : 'Додати в обране'}
                  >
                    {isFav ? '★' : '☆'}
                  </button>
                </td>
                <td><strong>{item.cc}</strong></td>
                <td>{item.txt}</td>
                <td>{item.rate.toFixed(4)} грн</td>
                <td>{item.exchangedate}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default CurrencyTable;