import { useEffect, useState } from 'react';
import { createEvent, deleteEvent, getEvents, updateEvent } from '../services/eventService.js';
import { useAuth } from '../../../shared/context/AuthContext.jsx';

export default function EventsPage() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState({ nombre: '', fecha: '', lugar: '', capacidad: '' });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadEvents = async () => {
    try {
      const response = await getEvents();
      setEvents(Array.isArray(response) ? response : []);
    } catch (err) {
      setError(err?.response?.data?.message || 'No se pudieron cargar eventos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const getCurrentUserId = () => {
    const persistedUser = JSON.parse(localStorage.getItem('user') || 'null');
    return user?.id || user?._id || user?.userId || user?.sub || persistedUser?.id || persistedUser?._id || persistedUser?.userId || persistedUser?.sub || '';
  };

  const submit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        creadorId: getCurrentUserId(),
        creadorNombre: user?.username || user?.nombre || user?.name || user?.correo || 'Usuario',
        fecha: form.fecha ? new Date(form.fecha).toISOString() : '',
        capacidad: Number(form.capacidad),
      };

      if (editingId) {
        await updateEvent(editingId, payload);
      } else {
        await createEvent(payload);
      }
      setForm({ nombre: '', fecha: '', lugar: '', capacidad: '' });
      setEditingId(null);
      loadEvents();
    } catch (err) {
      setError(err?.response?.data?.message || 'Error al guardar evento');
    }
  };

  const remove = async (id) => {
    try {
      await deleteEvent(id);
      loadEvents();
    } catch (err) {
      setError(err?.response?.data?.message || 'Error al eliminar evento');
    }
  };

  const startEdit = (event) => {
    setEditingId(event._id);
    const fechaLocal = event.fecha ? new Date(event.fecha).toISOString().slice(0, 16) : '';
    setForm({ nombre: event.nombre, fecha: fechaLocal, lugar: event.lugar, capacidad: event.capacidad });
  };

  const canManageEvent = (event) => {
    const currentUserId = getCurrentUserId();
    const eventCreatorId = event?.creadorId == null ? null : String(event.creadorId);
    const currentUserIdString = currentUserId == null ? null : String(currentUserId);

    return Boolean(currentUserIdString && eventCreatorId && currentUserIdString === eventCreatorId);
  };

  const getCreatorLabel = (event) => {
    if (canManageEvent(event)) {
      return user?.username || user?.nombre || user?.name || 'Tú';
    }

    if (event?.creadorNombre) {
      return event.creadorNombre;
    }

    if (event?.creadorId) {
      return 'Usuario';
    }

    return 'Sin datos';
  };

  return (
    <div className="grid">
      <section className="page-hero">
        <div>
          <span className="badge">Eventos</span>
          <h2>Organiza y gestiona tus experiencias</h2>
          <p>Crea eventos con hasta 5 cupos, edita lo que necesites y mantén el control del panel.</p>
        </div>
      </section>

      <form onSubmit={submit} className="card grid">
        <input className="input" placeholder="Nombre" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
        <input
          className="input"
          placeholder="Fecha y hora"
          type="datetime-local"
          value={form.fecha}
          onChange={(e) => setForm({ ...form, fecha: e.target.value })}
        />
        <input className="input" placeholder="Lugar" value={form.lugar} onChange={(e) => setForm({ ...form, lugar: e.target.value })} />
        <input className="input" placeholder="Cupo" type="number" min="1" max="5" value={form.capacidad} onChange={(e) => setForm({ ...form, capacidad: e.target.value })} />
        <button className="btn btn-primary" type="submit">{editingId ? 'Actualizar' : 'Crear evento'}</button>
      </form>

      {error && <div className="card info-card">{error}</div>}

      {loading ? <div className="card">Cargando eventos...</div> : (
        <div className="grid">
          {events.map((event) => (
            <div key={event._id} className="card event-card">
              <div>
                <h3>{event.nombre}</h3>
                <p>{event.lugar}</p>
                <p>{new Date(event.fecha).toLocaleString()}</p>
                <p><strong>Cupo:</strong> {event.capacidad}</p>
                <p><strong>Creador:</strong> {getCreatorLabel(event)}</p>
              </div>
              {canManageEvent(event) ? (
                <div className="button-row">
                  <button className="btn btn-secondary" type="button" onClick={() => startEdit(event)}>Editar</button>
                  <button className="btn btn-primary" type="button" onClick={() => remove(event._id)}>Eliminar</button>
                </div>
              ) : (
                <p className="muted">Solo el creador puede editar este evento.</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
