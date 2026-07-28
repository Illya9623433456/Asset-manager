const API_BASE_URL = '/api';

export const apiFetch = async (endpoint, options = {}) => {
  const csrfToken = localStorage.getItem('csrf_token') || '';

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    credentials: 'include', 
    headers: {
      'Content-Type': 'application/json',
      'X-CSRF-Token': csrfToken, 
      ...options.headers,
    },
  });

  if (response.status === 401 || response.status === 403) {
    const errorData = await response.json().catch(() => ({}));
    if (!endpoint.includes('/login')) {
      localStorage.removeItem('logged_user');
      localStorage.removeItem('csrf_token');
      window.location.reload();
    }
    
    throw new Error(errorData.error || 'Sesja wygasła lub brak uprawnień. Zaloguj się ponownie.');
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || 'Błąd serwera API.');
  }
  return response.json();
};