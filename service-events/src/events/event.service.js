import Event from './event.model.js';

const buildFilters = ({ nombre, fecha, lugar }) => {
  const filters = {};

  if (nombre) {
    filters.nombre = { $regex: nombre, $options: 'i' };
  }

  if (fecha) {
    filters.fecha = { $eq: new Date(fecha) };
  }

  if (lugar) {
    filters.lugar = { $regex: lugar, $options: 'i' };
  }

  return filters;
};

const getCreatorId = (user) => {
  const rawId = user?.id || user?.sub || user?.userId || user?._id || null;
  return rawId == null ? null : String(rawId);
};

const ensureOwner = (event, user) => {
  const creatorId = getCreatorId(user);
  const eventCreatorId = event?.creadorId == null ? null : String(event.creadorId);

  if (!event || !creatorId || eventCreatorId !== creatorId) {
    const error = new Error('No tienes permiso para modificar este evento');
    error.statusCode = 403;
    throw error;
  }
};

export const eventService = {
  async create(eventData, user) {
    const creatorIdFromBody = eventData?.creadorId == null ? null : String(eventData.creadorId);
    const creatorId = creatorIdFromBody || getCreatorId(user) || eventData?.userId || null;
    const creatorName = eventData?.creadorNombre || eventData?.username || eventData?.userName || user?.nombre || user?.username || user?.name || '';
    const event = new Event({ ...eventData, creadorId: creatorId, creadorNombre: creatorName });
    await event.save();
    return event;
  },

  async list(filters = {}) {
    const query = buildFilters(filters);
    return Event.find(query).sort({ fecha: 1 });
  },

  async getById(id) {
    return Event.findById(id);
  },

  async updateById(id, updateData, user) {
    const event = await Event.findById(id);

    if (!event) {
      return null;
    }

    ensureOwner(event, user);

    Object.assign(event, updateData);
    await event.save();
    return event;
  },

  async deleteById(id, user) {
    const event = await Event.findById(id);

    if (!event) {
      return null;
    }

    ensureOwner(event, user);
    await Event.findByIdAndDelete(id);
    return event;
  },
};
