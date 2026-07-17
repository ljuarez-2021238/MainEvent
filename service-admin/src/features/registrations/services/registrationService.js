import api from '../../../shared/api/axios.js';

const REGISTRATIONS_URL = import.meta.env.VITE_REGISTRATIONS_SERVICE_URL || 'http://localhost:4003';

const unwrap = (response) => response?.data?.data ?? response?.data ?? response;

export const registerAttendee = async (payload) => {
  const response = await api.post(`${REGISTRATIONS_URL}/registrations`, payload);
  return unwrap(response);
};

export const cancelRegistration = async (id) => {
  const response = await api.delete(`${REGISTRATIONS_URL}/registrations/${id}`);
  return unwrap(response);
};

export const getAttendees = async (eventoId) => {
  const response = await api.get(`${REGISTRATIONS_URL}/events/${eventoId}/attendees`);
  return unwrap(response);
};

export const getAvailableEvents = async () => {
  const response = await api.get(`${REGISTRATIONS_URL}/events/available`);
  return unwrap(response);
};

export const getFullEvents = async () => {
  const response = await api.get(`${REGISTRATIONS_URL}/events/full`);
  return unwrap(response);
};

export const getSummary = async () => {
  const response = await api.get(`${REGISTRATIONS_URL}/summary`);
  return unwrap(response);
};

export const getMyRegistrations = async () => {
  const response = await api.get(`${REGISTRATIONS_URL}/registrations/me`);
  return unwrap(response);
};
