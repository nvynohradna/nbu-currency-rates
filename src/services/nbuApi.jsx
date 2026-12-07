const BASE_URL = import.meta.env.VITE_NBU_API_URL;

export function formatDateForApi(dateString) {
  return dateString.replaceAll('-', '');
}


export async function fetchExchangeRates(dateString = '') {
  let url = `${BASE_URL}?json`;

  if (dateString) {
    const formattedDate = formatDateForApi(dateString);
    url = `${BASE_URL}?date=${formattedDate}&json`;
  }

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Помилка сервера НБУ: ${response.status}`);
  }

  const data = await response.json();
  return data;
}


export async function fetchCurrencyHistory(valcode, startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const dates = [];

  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    dates.push(`${year}${month}${day}`);
  }

  const requests = dates.map(async (apiDate) => {
    const url = `${BASE_URL}?valcode=${valcode}&date=${apiDate}&json`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('Не вдалося завантажити дані за період');
    }
    const data = await response.json();

    return data[0] || null;
  });

  const results = await Promise.all(requests);

  return results.filter((item) => item !== null);
}