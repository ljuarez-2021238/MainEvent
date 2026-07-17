import Inscripcion from '../models/Inscripcion.js';
import eventsClient from '../config/eventsClient.js';

export const obtenerEventoDelServicio = async (eventoId, token) => {
  const response = await eventsClient.get(`/events/${eventoId}`, {
    headers: {
      Authorization: token,
    },
  });

  if (!response.data?.success) {
    throw new Error('Respuesta inválida del servicio de eventos');
  }

  return response.data.data;
};

export const obtenerEventosDelServicio = async (token) => {
  const response = await eventsClient.get('/events', {
    headers: {
      Authorization: token,
    },
  });

  if (!response.data?.success) {
    throw new Error('Respuesta inválida del servicio de eventos');
  }

  return response.data.data;
};

export const crearInscripcion = async (eventoId, usuarioId, token) => {
  const evento = await obtenerEventoDelServicio(eventoId, token);

  const existente = await Inscripcion.findOne({ eventoId, usuarioId });
  if (existente) {
    const error = new Error('Ya estás inscrito en este evento');
    error.statusCode = 409;
    throw error;
  }

  const inscripcionesActuales = await Inscripcion.countDocuments({ eventoId });

  if (inscripcionesActuales >= evento.capacidad) {
    const error = new Error('El evento está lleno');
    error.statusCode = 409;
    throw error;
  }

  const nuevaInscripcion = new Inscripcion({ eventoId, usuarioId });
  await nuevaInscripcion.save();

  return {
    id: nuevaInscripcion._id,
    eventoId: nuevaInscripcion.eventoId,
    usuarioId: nuevaInscripcion.usuarioId,
    fechaInscripcion: nuevaInscripcion.fechaInscripcion,
  };
};

export const cancelarInscripcion = async (inscripcionId, usuarioId) => {
  const inscripcion = await Inscripcion.findById(inscripcionId);

  if (!inscripcion) {
    const error = new Error('Inscripción no encontrada');
    error.statusCode = 404;
    throw error;
  }

  if (inscripcion.usuarioId !== usuarioId) {
    const error = new Error('No tienes permiso para cancelar esta inscripción');
    error.statusCode = 403;
    throw error;
  }

  await Inscripcion.findByIdAndDelete(inscripcionId);
  return { message: 'Inscripción cancelada exitosamente' };
};

export const obtenerAsistentes = async (eventoId) => {
  const inscripciones = await Inscripcion.find({ eventoId }).select('usuarioId');
  return {
    eventoId,
    asistentes: inscripciones.map((item) => item.usuarioId),
    total: inscripciones.length,
  };
};

export const obtenerEventosDisponibles = async (token) => {
  const eventos = await obtenerEventosDelServicio(token);
  const eventosDisponibles = [];

  for (const evento of eventos) {
    const inscritos = await Inscripcion.countDocuments({ eventoId: evento._id });
    if (inscritos < evento.capacidad) {
      eventosDisponibles.push({
        ...evento,
        inscritos,
        disponibles: evento.capacidad - inscritos,
      });
    }
  }

  return { eventosDisponibles, total: eventosDisponibles.length };
};

export const obtenerMisInscripciones = async (usuarioId, token) => {
  const eventos = await obtenerEventosDelServicio(token);
  const inscripciones = await Inscripcion.find({ usuarioId }).lean();

  const eventosInscritos = inscripciones
    .map((inscripcion) => {
      const evento = eventos.find((item) => item._id === inscripcion.eventoId || item._id?.toString() === inscripcion.eventoId?.toString());
      if (!evento) {
        return null;
      }
      return {
        ...inscripcion,
        evento,
      };
    })
    .filter(Boolean);

  return { eventosInscritos, total: eventosInscritos.length };
};

export const obtenerEventosLlenos = async (token) => {
  const eventos = await obtenerEventosDelServicio(token);
  const eventosLlenos = [];

  for (const evento of eventos) {
    const inscritos = await Inscripcion.countDocuments({ eventoId: evento._id });
    if (inscritos >= evento.capacidad) {
      eventosLlenos.push({
        ...evento,
        inscritos,
        disponibles: 0,
      });
    }
  }

  return { eventosLlenos, total: eventosLlenos.length };
};

export const obtenerResumenOcupacion = async (token) => {
  const eventos = await obtenerEventosDelServicio(token);
  const lowInventoryThreshold = parseInt(process.env.LOW_INVENTORY_THRESHOLD || '5', 10);
  const resumen = [];

  for (const evento of eventos) {
    const inscritos = await Inscripcion.countDocuments({ eventoId: evento._id });
    const disponibles = evento.capacidad - inscritos;
    const porcentajeOcupacion = evento.capacidad > 0 ? (inscritos / evento.capacidad) * 100 : 0;

    resumen.push({
      eventoId: evento._id,
      nombre: evento.nombre,
      capacidad: evento.capacidad,
      inscritos,
      disponibles,
      porcentajeOcupacion: porcentajeOcupacion.toFixed(2),
      inventarioBajo: disponibles <= lowInventoryThreshold,
    });
  }

  resumen.sort((a, b) => parseFloat(b.porcentajeOcupacion) - parseFloat(a.porcentajeOcupacion));

  return { resumen, total: resumen.length, lowInventoryThreshold };
};
