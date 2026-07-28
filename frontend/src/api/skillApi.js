import { apiFetch } from './apiClient';

export const getSkills = () => apiFetch('/skills');

/**
 * @param {Object} payload 
 * @param {number|string|null} id
 */
export const saveSkill = (payload, id = null) => {
  const bodyData = id ? { ...payload, id } : payload;

  return apiFetch('/skills', {
    method: 'POST',
    body: JSON.stringify(bodyData)
  });
};

/**
 * @param {number|string} id 
 */
export const deleteSkill = (id) => {
  if (!id) {
    return Promise.reject(new Error('Nie podano ID kompetencji do usunięcia.'));
  }

  return apiFetch(`/skills/${id}`, { 
    method: 'DELETE' 
  });
};