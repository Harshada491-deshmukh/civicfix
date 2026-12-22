const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status) { super(message); this.status = status; }
}

export const getToken = () => localStorage.getItem('civicfix_token');
export const setToken = (t) => (t ? localStorage.setItem('civicfix_token', t) : localStorage.removeItem('civicfix_token'));

async function request(path, { method = 'GET', json, form, signal } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (json) headers['Content-Type'] = 'application/json';
  let res;
  try {
    res = await fetch(`${BASE}/api${path}`, { method, headers, body: json ? JSON.stringify(json) : form, signal });
  } catch (e) {
    if (e.name === 'AbortError') throw e;
    throw new ApiError('Cannot reach the server. Check your connection and try again.', 0);
  }
  let data = null;
  try { data = await res.json(); } catch { /* empty */ }
  if (!res.ok) {
    if (res.status === 401 && token && !path.startsWith('/auth/login')) window.dispatchEvent(new Event('civicfix:unauthorized'));
    throw new ApiError(data?.message || 'Request failed.', res.status);
  }
  return data;
}

const qs = (o) => {
  const p = new URLSearchParams();
  Object.entries(o).forEach(([k, v]) => v !== '' && v != null && v !== 'all' && p.set(k, v));
  const s = p.toString();
  return s ? `?${s}` : '';
};

export const api = {
  register: (json) => request('/auth/register', { method: 'POST', json }),
  login: (json) => request('/auth/login', { method: 'POST', json }),
  me: () => request('/auth/me'),
  stats: () => request('/stats'),
  complaints: (params = {}, signal) => request(`/complaints${qs(params)}`, { signal }),
  complaint: (id) => request(`/complaints/${id}`),
  createComplaint: (form) => request('/complaints', { method: 'POST', form }),
  updateStatus: (id, form) => request(`/complaints/${id}/status`, { method: 'PATCH', form }),
};
