const API_URL = 'http://localhost:5001/api';

// Get token from localStorage
const getToken = () => localStorage.getItem('fleetflow_token');

// Generic fetch wrapper
async function fetchAPI<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  
  const config: RequestInit = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  };

  const response = await fetch(`${API_URL}${endpoint}`, config);
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Something went wrong');
  }
  
  return response.json();
}

// Auth API
export const authAPI = {
  login: (username: string, password: string) =>
    fetchAPI<{ token: string; user: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  register: (data: { username: string; email: string; password: string; name: string; role: string }) =>
    fetchAPI<{ token: string; user: any }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getMe: () => fetchAPI<any>('/auth/me'),
};

// Vehicles API
export const vehiclesAPI = {
  getAll: () => fetchAPI<any[]>('/vehicles'),
  create: (data: any) => fetchAPI<any>('/vehicles', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) => fetchAPI<any>(`/vehicles/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) => fetchAPI<any>(`/vehicles/${id}`, { method: 'DELETE' }),
};

// Drivers API
export const driversAPI = {
  getAll: () => fetchAPI<any[]>('/drivers'),
  create: (data: any) => fetchAPI<any>('/drivers', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) => fetchAPI<any>(`/drivers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
};

// Trips API
export const tripsAPI = {
  getAll: () => fetchAPI<any[]>('/trips'),
  create: (data: any) => fetchAPI<any>('/trips', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) => fetchAPI<any>(`/trips/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
};

// Maintenance API
export const maintenanceAPI = {
  getAll: () => fetchAPI<any[]>('/maintenance'),
  create: (data: any) => fetchAPI<any>('/maintenance', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) => fetchAPI<any>(`/maintenance/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
};

// Fuel API
export const fuelAPI = {
  getAll: () => fetchAPI<any[]>('/fuel'),
  create: (data: any) => fetchAPI<any>('/fuel', { method: 'POST', body: JSON.stringify(data) }),
};

// Requests API
export const requestsAPI = {
  getAll: () => fetchAPI<any[]>('/requests'),
  create: (data: any) => fetchAPI<any>('/requests', { method: 'POST', body: JSON.stringify(data) }),
  respond: (id: string, data: { status: string; response: string }) =>
    fetchAPI<any>(`/requests/${id}/respond`, { method: 'PUT', body: JSON.stringify(data) }),
};

// Seed API
export const seedAPI = {
  seed: () => fetchAPI<any>('/seed', { method: 'POST' }),
};

// Token management
export const setToken = (token: string) => localStorage.setItem('fleetflow_token', token);
export const removeToken = () => localStorage.removeItem('fleetflow_token');
export const hasToken = () => !!getToken();
