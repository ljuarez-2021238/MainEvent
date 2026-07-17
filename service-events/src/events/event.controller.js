import { eventService } from './event.service.js';

export const createEventController = async (req, res, next) => {
  try {
    const event = await eventService.create(req.body, req.user);
    res.status(201).json({
      success: true,
      message: 'Evento registrado exitosamente',
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

export const getEventsController = async (req, res, next) => {
  try {
    const events = await eventService.list(req.query);
    res.status(200).json({
      success: true,
      data: events,
    });
  } catch (error) {
    next(error);
  }
};

export const getEventByIdController = async (req, res, next) => {
  try {
    const event = await eventService.getById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Evento no encontrado',
      });
    }

    res.status(200).json({
      success: true,
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

export const updateEventController = async (req, res, next) => {
  try {
    const event = await eventService.updateById(req.params.id, req.body, req.user);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Evento no encontrado',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Evento actualizado exitosamente',
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteEventController = async (req, res, next) => {
  try {
    const event = await eventService.deleteById(req.params.id, req.user);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Evento no encontrado',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Evento eliminado exitosamente',
      data: { deleted: true },
    });
  } catch (error) {
    next(error);
  }
};

export const healthcheck = (req, res) => {
  res.status(200).json({ status: 'ok' });
};
