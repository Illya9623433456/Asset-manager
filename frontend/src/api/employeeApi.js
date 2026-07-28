import { apiFetch } from './apiClient';

export const getEmployees = () => apiFetch('/employees');

/**
 * @param {Object} payload 
 * @param {number|string|null} id 
 */
export const saveEmployee = (payload, id = null) => {
  const endpoint = id ? `/employees/${id}` : '/employees';

  return apiFetch(endpoint, {
    method: 'POST',
    body: JSON.stringify(payload)
  });
};

/**
 * @param {number|string} id 
 */
export const deleteEmployee = (id) => {
  if (!id) {
    return Promise.reject(new Error('Nie podano ID pracownika do usunięcia.'));
  }

  return apiFetch(`/employees/${id}`, { 
    method: 'DELETE' 
  });
};