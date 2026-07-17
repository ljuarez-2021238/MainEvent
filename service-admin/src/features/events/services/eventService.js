import api from '../../../shared/api/axios.js';

const EVENTS_URL = import.meta.env.VITE_EVENTS_SERVICE_URL || 'http://localhost:4002/EventService/v1';

const unwrap = (response) => response?.data?.data ?? response?.data ?? response;

export const getEvents = async () => {
  const response = await api.get(`${EVENTS_URL}/events`);
  return unwrap(response);
};

export const createEvent = async (payload) => {
  const response = await api.post(`${EVENTS_URL}/events`, payload);
  return unwrap(response);
};

export const updateEvent = async (id, payload) => {
  const response = await api.put(`${EVENTS_URL}/events/${id}`, payload);
  return unwrap(response);
};

export const deleteEvent = async (id) => {
  const response = await api.delete(`${EVENTS_URL}/events/${id}`);
  return unwrap(response);
};
