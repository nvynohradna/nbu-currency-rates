import { NavLink } from 'react-router-dom';

function Header() {
  return (
    <header className="header">
      <div className="container header-content">
        <h1 className="logo">Курси валют НБУ</h1>
        <nav className="nav">
          <NavLink to="/" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
            Курси валют
          </NavLink>
          <NavLink to="/converter" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
            Конвертер
          </NavLink>
          <NavLink to="/history" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
            Динаміка курсу
          </NavLink>
        </nav>
      </div>
    </header>
  );
}

export default Header;