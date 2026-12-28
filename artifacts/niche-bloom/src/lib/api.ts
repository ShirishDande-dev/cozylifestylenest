const API_BASE = import.meta.env.VITE_API_URL || '';

export class ApiError extends Error {
  constructor(public status: number, public body: any, message: string) {
    super(message);
  }
}

async function fetchWithAuth(endpoint: string, options: RequestInit = {}) {
  const accessToken = localStorage.getItem('nb.access_token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...(accessToken ? { 'Authorization': `Bearer ${accessToken}` } : {}),
    ...options.headers,
  };

  let response = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });

  // Handle token expiration (401)
  if (response.status === 401) {
    const refreshToken = localStorage.getItem('nb.refresh_token');
    if (refreshToken) {
      const refreshRes = await fetch(`${API_BASE}/api/v1/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });

      if (refreshRes.ok) {
        const { access_token } = await refreshRes.json();
        localStorage.setItem('nb.access_token', access_token);
        
        // Retry the original request with new token
        headers['Authorization'] = `Bearer ${access_token}`;
        response = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
      } else {
        // Refresh token failed, clear auth
        localStorage.removeItem('nb.access_token');
        localStorage.removeItem('nb.refresh_token');
      }
    }
  }

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new ApiError(response.status, body, body.detail || 'API Request Failed');
  }

  if (response.status === 204) return null;
  return response.json();
}

export const api = {
  get: (url: string) => fetchWithAuth(url, { method: 'GET' }),
  post: (url: string, data?: any) => fetchWithAuth(url, {
    method: 'POST',
    body: data ? JSON.stringify(data) : undefined,
  }),
  put: (url: string, data?: any) => fetchWithAuth(url, {
    method: 'PUT',
    body: data ? JSON.stringify(data) : undefined,
  }),
  delete: (url: string) => fetchWithAuth(url, { method: 'DELETE' }),
  
  // Specialized for file uploads
  upload: async (url: string, formData: FormData) => {
    const accessToken = localStorage.getItem('nb.access_token');
    const response = await fetch(`${API_BASE}${url}`, {
      method: 'POST',
      headers: {
        ...(accessToken ? { 'Authorization': `Bearer ${accessToken}` } : {}),
      },
      body: formData,
    });
    return response.json();
  }
};