import axios from 'axios';

const api = axios.create({
    baseURL: '/api', // Vite proxy handles routing to :8000
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request Interceptor (Attach Token)
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('access');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response Interceptor (Handle 401 & Refresh Token)
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        // If error is 401 and we haven't retried yet
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;
            try {
                const refreshToken = localStorage.getItem('refresh');
                if (refreshToken) {
                    const response = await axios.post('/api/auth/token/refresh/', {
                        refresh: refreshToken,
                    });
                    
                    const { access } = response.data;
                    localStorage.setItem('access', access);
                    
                    // Update header and retry original request
                    originalRequest.headers.Authorization = `Bearer ${access}`;
                    return api(originalRequest);
                }
            } catch (refreshError) {
                // Refresh failed (token expired) — force logout
                localStorage.removeItem('access');
                localStorage.removeItem('refresh');
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default api;
