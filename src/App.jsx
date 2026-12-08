import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import RatesPage from './pages/RatesPage';
import ConverterPage from './pages/ConverterPage';
import HistoryPage from './pages/HistoryPage';
import './App.css';

const STORAGE_KEY = 'favoriteCurrencies';

function App() {
  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    } catch {
    }
  }, [favorites]);

  const handleToggleFavorite = (currencyCode) => {
    if (!currencyCode) return;
    setFavorites((prev) => {
      const safePrev = Array.isArray(prev) ? prev : [];
      return safePrev.includes(currencyCode)
        ? safePrev.filter((code) => code !== currencyCode)
        : [...safePrev, currencyCode];
    });
  };

  return (
    <BrowserRouter>
      <div className="app">
        <Header />
        <main className="container">
          <Routes>
            <Route
              path="/"
              element={
                <RatesPage
                  favorites={favorites}
                  onToggleFavorite={handleToggleFavorite}
                />
              }
            />
            <Route path="/converter" element={<ConverterPage />} />
            <Route path="/history" element={<HistoryPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;і