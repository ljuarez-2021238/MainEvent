import { Link, Outlet } from 'react-router-dom';

export default function PublicLayout() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="container topbar-inner">
          <div className="brand">
            <span className="brand-mark">M</span>
            <div>
              <strong>MainEvent</strong>
              <small>Gestión profesional</small>
            </div>
          </div>
          <nav className="nav-links">
            <Link className="nav-link" to="/login">Login</Link>
            <Link className="nav-link" to="/register">Registro</Link>
          </nav>
        </div>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </div>
  );
}
