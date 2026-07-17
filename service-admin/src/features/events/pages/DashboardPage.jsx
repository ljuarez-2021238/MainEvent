import { useEffect, useState } from 'react';
import { getSummary } from '../../registrations/services/registrationService.js';
import { getEvents } from '../../events/services/eventService.js';

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [summaryRes, eventsRes] = await Promise.all([
          getSummary(),
          getEvents(),
        ]);

        setSummary(summaryRes || null);
        setEvents(Array.isArray(eventsRes) ? eventsRes : []);
      } catch (err) {
        setError(err?.response?.data?.error || 'No se pudo cargar el resumen');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const summaryItems = summary?.resumen?.slice(0, 5) || [];

  return (
    <div className="grid">
      <section className="page-hero">
        <div>
          <span className="badge">Dashboard</span>
          <h2>Tu vista general del estado de los eventos</h2>
          <p>Mira qué eventos están ocupados, cuáles aún tienen espacio y cuáles ya están completos.</p>
        </div>
      </section>

      {loading && <div className="card">Cargando resumen...</div>}
      {error && <div className="card info-card">{error}</div>}

      <div className="card">
        <div className="section-title">
          <h3>Resumen general</h3>
          <span className="badge badge-secondary">{summary?.total || events.length} eventos</span>
        </div>

        {summaryItems.length > 0 ? (
          <div className="grid">
            {summaryItems.map((item) => (
              <div key={item.eventoId} className="stat-card">
                <strong>{item.nombre}</strong>
                <p>{item.inscritos}/{item.capacidad} inscritos</p>
                <p className="muted">{item.disponibles > 0 ? `${item.disponibles} cupos disponibles` : 'Sin cupos disponibles'}</p>
                <p className={item.disponibles > 0 ? 'status-positive' : 'status-negative'}>
                  {item.disponibles > 0 ? 'Disponible' : 'Completo'}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid">
            {events.slice(0, 5).map((event) => (
              <div key={event._id} className="stat-card">
                <strong>{event.nombre}</strong>
                <p>{event.lugar}</p>
                <p className="muted">{new Date(event.fecha).toLocaleString()}</p>
                <p className="status-positive">Disponible para gestión</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
