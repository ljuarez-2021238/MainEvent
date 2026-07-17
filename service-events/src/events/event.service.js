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

export const eventService = {
  async create(eventData) {
    const event = new Event(eventData);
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

  async updateById(id, updateData) {
    return Event.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });
  },

  async deleteById(id) {
    return Event.findByIdAndDelete(id);
  },
};
