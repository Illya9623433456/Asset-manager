import { apiFetch } from './apiClient';

export const getLicenses = () => apiFetch('/licenses');

/**
 * @param {Object} payload 
 * @param {number|string|null} id
 */
export const saveLicense = (payload, id = null) => {
  const endpoint = id ? `/licenses/${id}` : '/licenses';

  return apiFetch(endpoint, {
    method: 'POST',
    body: JSON.stringify(payload)
  });
};

/**
 * @param {number|string} id 
 */
export const deleteLicense = (id) => {
  if (!id) {
    return Promise.reject(new Error('Nie podano ID licencji do usunięcia.'));
  }

  return apiFetch(`/licenses/${id}`, { 
    method: 'DELETE' 
  });
};