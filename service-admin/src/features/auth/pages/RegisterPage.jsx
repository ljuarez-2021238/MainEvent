import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { registerUser } from '../services/authService.js';

export default function RegisterPage() {
  const [form, setForm] = useState({ nombre: '', correo: '', password: '' });
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await registerUser(form);
      setMessage('Registro exitoso. Ahora puedes iniciar sesión.');
      setTimeout(() => navigate('/login'), 1000);
    } catch (error) {
      setMessage(error?.response?.data?.message || 'Error al registrar usuario');
    }
  };

  return (
    <div className="auth-shell">
      <div className="hero-panel">
        <span className="badge">Nuevo usuario</span>
        <h2>Abre tu cuenta y empieza a organizar eventos</h2>
        <p>Tupanel de control te permitirá crear eventos, asignar cupos y gestionar inscripciones sin complicaciones.</p>
      </div>
      <div className="card auth-card">
        <h2>Registro</h2>
        <form onSubmit={handleSubmit} className="grid">
          <input className="input" placeholder="Nombre" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
          <input className="input" placeholder="Correo" value={form.correo} onChange={(e) => setForm({ ...form, correo: e.target.value })} />
          <input className="input" type="password" placeholder="Contraseña" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <button className="btn btn-primary" type="submit">Crear cuenta</button>
        </form>
        {message && <p className="muted">{message}</p>}
      </div>
    </div>
  );
}
