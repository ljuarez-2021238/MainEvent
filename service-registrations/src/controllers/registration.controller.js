import * as registrationService from '../services/registration.service.js';

export const createRegistration = async (req, res, next) => {
  try {
    const { eventoId } = req.body;
    const usuarioId = req.user.id || req.user.userId || req.user.sub;

    const data = await registrationService.crearInscripcion(eventoId, usuarioId, req.token);
    return res.status(201).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const deleteRegistration = async (req, res, next) => {
  try {
    const { id } = req.params;
    const usuarioId = req.user.id || req.user.userId || req.user.sub;

    const data = await registrationService.cancelarInscripcion(id, usuarioId);
    return res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const getAttendees = async (req, res, next) => {
  try {
    const { eventoId } = req.params;
    const data = await registrationService.obtenerAsistentes(eventoId);
    return res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const getAvailableEvents = async (req, res, next) => {
  try {
    const data = await registrationService.obtenerEventosDisponibles(req.token);
    return res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const getFullEvents = async (req, res, next) => {
  try {
    const data = await registrationService.obtenerEventosLlenos(req.token);
    return res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const getSummary = async (req, res, next) => {
  try {
    const data = await registrationService.obtenerResumenOcupacion(req.token);
    return res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const getMyRegistrations = async (req, res, next) => {
  try {
    const usuarioId = req.user.id || req.user.userId || req.user.sub;
    const data = await registrationService.obtenerMisInscripciones(usuarioId, req.token);
    return res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const healthCheck = (req, res) => {
  return res.json({ success: true, data: { status: 'ok' } });
};
