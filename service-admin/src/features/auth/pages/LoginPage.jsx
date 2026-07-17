import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser } from '../services/authService.js';
import { useAuth } from '../../../shared/context/AuthContext.jsx';

export default function LoginPage() {
  const [form, setForm] = useState({ correo: '', password: '' });
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await loginUser(form);
      const token = response?.token;
      const userData = response?.usuario;
      if (token) {
        login(userData, token);
        navigate('/dashboard');
      } else {
        setMessage('No se recibió un token válido');
      }
    } catch (error) {
      setMessage(error?.response?.data?.message || 'Error al iniciar sesión');
    }
  };

  return (
    <div className="auth-shell">
      <div className="hero-panel">
        <span className="badge">MainEvent</span>
        <h2>Gestiona tus eventos con una experiencia premium</h2>
        <p>Organiza, controla cupos y gestiona inscripciones desde una sola plataforma moderna.</p>
      </div>
      <div className="card auth-card">
        <h2>Iniciar sesión</h2>
        <form onSubmit={handleSubmit} className="grid">
          <input className="input" placeholder="Correo" value={form.correo} onChange={(e) => setForm({ ...form, correo: e.target.value })} />
          <input className="input" type="password" placeholder="Contraseña" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <button className="btn btn-primary" type="submit">Entrar</button>
        </form>
        {message && <p className="muted">{message}</p>}
      </div>
    </div>
  );
}
