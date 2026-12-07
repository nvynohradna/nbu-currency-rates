import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import RatesPage from './pages/RatesPage';
import ConverterPage from './pages/ConverterPage';
import HistoryPage from './pages/HistoryPage';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <Header />
        <main className="container">
          <Routes>
            <Route path="/" element={<RatesPage />} />
            <Route path="/converter" element={<ConverterPage />} />
            <Route path="/history" element={<HistoryPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;