import api from '../../../shared/api/axios.js';

const AUTH_URL = import.meta.env.VITE_AUTH_SERVICE_URL || 'http://localhost:4001/auth';

export const registerUser = async (payload) => {
  const response = await api.post(`${AUTH_URL}/register`, payload);
  return response.data?.data ?? response.data;
};

export const loginUser = async (payload) => {
  const response = await api.post(`${AUTH_URL}/login`, payload);
  return response.data?.data ?? response.data;
};
