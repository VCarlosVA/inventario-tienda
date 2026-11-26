import axios from 'axios';
export const cliente = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
    timeout: 20000,
});
cliente.interceptors.request.use((config) => {
    const token = localStorage.getItem('inventario_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});
cliente.interceptors.response.use(
    (r) => r,
    (error) => {
        if (
            error.response?.status === 401 &&
            !String(error.config?.url || '').includes('/auth/login')
        ) {
            localStorage.removeItem('inventario_token');
            localStorage.removeItem('inventario_usuario');
            if (location.pathname != '/login') location.href = '/login';
        }
        return Promise.reject(error);
    },
);
export function mensajeError(error: unknown): string {
    const e = error as { response?: { data?: { message?: string | string[] } }; message?: string };
    const m = e.response?.data?.message;
    return Array.isArray(m) ? m.join('. ') : m || e.message || 'Ocurrió un error inesperado.';
}
