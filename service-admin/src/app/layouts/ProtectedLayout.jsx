import { Link, Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../shared/context/AuthContext.jsx';

export default function ProtectedLayout() {
  const { user, token, logout } = useAuth();

  if (!user && !token) {
    return <Navigate to="/login" replace />;
  }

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
            <Link className="nav-link" to="/dashboard">Dashboard</Link>
            <Link className="nav-link" to="/events">Eventos</Link>
            <Link className="nav-link" to="/registrations">Inscripciones</Link>
            <div className="user-pill">
              <span>{user?.nombre || user?.correo || 'Usuario'}</span>
              <button className="btn btn-secondary" type="button" onClick={logout}>Salir</button>
            </div>
          </nav>
        </div>
      </header>

      <main className="container">
        <Outlet />
      </main>
    </div>
  );
}
