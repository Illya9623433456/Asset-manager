import { apiFetch } from './apiClient';

export const getAssets = () => apiFetch('/assets');

/**
 * @param {Object} payload
 * @param {number|string|null} id 
 */
export const saveAsset = (payload, id = null) => {
  const endpoint = id ? `/assets/${id}` : '/assets';
  
  return apiFetch(endpoint, {
    method: 'POST',
    body: JSON.stringify(payload)
  });
};

/**
 * @param {number|string} id 
 */
export const deleteAsset = (id) => {
  if (!id) {
    return Promise.reject(new Error('Nie podano ID sprzętu do usunięcia.'));
  }
  
  return apiFetch(`/assets/${id}`, { 
    method: 'DELETE' 
  });
};