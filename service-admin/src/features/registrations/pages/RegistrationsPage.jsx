import { useEffect, useState } from 'react';
import { cancelRegistration, getAvailableEvents, getFullEvents, getMyRegistrations, getSummary, registerAttendee } from '../services/registrationService.js';

export default function RegistrationsPage() {
  const [available, setAvailable] = useState([]);
  const [full, setFull] = useState([]);
  const [summary, setSummary] = useState(null);
  const [myRegistrations, setMyRegistrations] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [availableRes, fullRes, summaryRes, myRes] = await Promise.all([
        getAvailableEvents(),
        getFullEvents(),
        getSummary(),
        getMyRegistrations(),
      ]);
      setAvailable(availableRes?.eventosDisponibles || []);
      setFull(fullRes?.eventosLlenos || []);
      setSummary(summaryRes || null);
      setMyRegistrations(myRes?.eventosInscritos || []);
    } catch (error) {
      setMessage(error?.response?.data?.error || error?.message || 'Error al cargar inscripciones');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRegister = async (eventoId) => {
    try {
      await registerAttendee({ eventoId });
      setMessage('Inscripción registrada correctamente');
      loadData();
    } catch (error) {
      setMessage(error?.response?.data?.error || error?.message || 'No se pudo registrar');
    }
  };

  const remove = async (id) => {
    try {
      await cancelRegistration(id);
      setMessage('Inscripción cancelada');
      loadData();
    } catch (error) {
      setMessage(error?.response?.data?.error || error?.message || 'No se pudo cancelar');
    }
  };

  return (
    <div className="grid">
      <section className="page-hero">
        <div>
          <span className="badge">Inscripciones</span>
          <h2>Reserva tu lugar con un solo clic</h2>
          <p>Explora los eventos con cupos disponibles, revisa los completos y gestiona tus inscripciones desde un mismo panel.</p>
        </div>
      </section>

      {message && <div className="card info-card">{message}</div>}

      {loading ? <div className="card">Cargando eventos...</div> : (
        <>
          <div className="grid grid-2">
            <div className="card">
              <div className="section-title">
                <h3>Eventos con cupos</h3>
                <span className="badge badge-success">Disponibles</span>
              </div>
              {available.length === 0 ? <p className="muted">No hay eventos con cupos disponibles en este momento.</p> : available.map((item) => (
                <div key={item._id} className="event-card">
                  <div>
                    <strong>{item.nombre}</strong>
                    <p>{item.lugar} · {new Date(item.fecha).toLocaleString()}</p>
                    <p className="muted">Quedan {item.disponibles} cupos</p>
                  </div>
                  <button className="btn btn-success" type="button" onClick={() => handleRegister(item._id)}>Inscribirme</button>
                </div>
              ))}
            </div>

            <div className="card">
              <div className="section-title">
                <h3>Eventos completos</h3>
                <span className="badge">Cerrados</span>
              </div>
              {full.length === 0 ? <p className="muted">No hay eventos completos por ahora.</p> : full.map((item) => (
                <div key={item._id} className="event-card closed-card">
                  <div>
                    <strong>{item.nombre}</strong>
                    <p>{item.lugar} · {new Date(item.fecha).toLocaleString()}</p>
                    <p className="muted">Sin cupos disponibles</p>
                  </div>
                  <span className="badge">Completo</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="section-title">
              <h3>Mis inscripciones</h3>
              <span className="badge badge-secondary">Tus reservas</span>
            </div>
            {myRegistrations.length === 0 ? <p className="muted">Aún no te has inscrito a ningún evento.</p> : myRegistrations.map((item) => (
              <div key={item._id} className="event-card">
                <div>
                  <strong>{item.evento?.nombre}</strong>
                  <p>{item.evento?.lugar} · {new Date(item.evento?.fecha).toLocaleString()}</p>
                </div>
                <button className="btn btn-secondary" type="button" onClick={() => remove(item._id)}>Cancelar</button>
              </div>
            ))}
          </div>

          {summary && (
            <div className="card">
              <div className="section-title">
                <h3>Resumen de ocupación</h3>
                <span className="badge badge-secondary">Estadísticas</span>
              </div>
              <p className="muted">Total eventos: {summary.total}</p>
              <div className="grid">
                {summary.resumen?.map((item) => (
                  <div key={item.eventoId} className="stat-card">
                    <strong>{item.nombre}</strong>
                    <p>{item.inscritos}/{item.capacidad} inscritos</p>
                    <p className="muted">{item.disponibles > 0 ? `${item.disponibles} cupos disponibles` : 'Sin cupos disponibles'}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
