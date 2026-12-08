import { cliente } from './cliente';
export const authApi = {
    captcha: () => cliente.get('/auth/captcha'),
    login: (datos: unknown) => cliente.post('/auth/login', datos),
    registro: (datos: unknown) => cliente.post('/auth/register', datos),
    olvidar: (correo: string) => cliente.post('/auth/olvide-password', { correo }),
    restablecer: (token: string, nuevaPassword: string) =>
        cliente.post('/auth/restablecer-password', { token, nuevaPassword }),
    perfil: () => cliente.get('/auth/perfil'),
    logout: () => cliente.post('/auth/logout'),
};
export const productosApi = {
    listar: (p: Record<string, unknown> = {}) => cliente.get('/productos', { params: p }),
    obtener: (id: number) => cliente.get(`/productos/${id}`),
    crear: (d: unknown) => cliente.post('/productos', d),
    subirImagen: (id: number, archivo: File) => {
        const datos = new FormData();
        datos.append('imagen', archivo);
        return cliente.post(`/productos/${id}/imagen`, datos);
    },
    quitarImagen: (id: number) => cliente.delete(`/productos/${id}/imagen`),
    editar: (id: number, d: unknown) => cliente.patch(`/productos/${id}`, d),
    eliminar: (id: number) => cliente.delete(`/productos/${id}`),
    eliminados: () => cliente.get('/productos/eliminados'),
    restaurar: (id: number) => cliente.patch(`/productos/${id}/restaurar`),
};
export const categoriasApi = {
    listar: () => cliente.get('/categorias'),
    crear: (d: unknown) => cliente.post('/categorias', d),
    editar: (id: number, d: unknown) => cliente.patch(`/categorias/${id}`, d),
    eliminar: (id: number) => cliente.delete(`/categorias/${id}`),
    eliminadas: () => cliente.get('/categorias/eliminadas'),
    restaurar: (id: number) => cliente.patch(`/categorias/${id}/restaurar`),
};
export const proveedoresApi = {
    listar: () => cliente.get('/proveedores'),
    crear: (d: unknown) => cliente.post('/proveedores', d),
    editar: (id: number, d: unknown) => cliente.patch(`/proveedores/${id}`, d),
    eliminar: (id: number) => cliente.delete(`/proveedores/${id}`),
    eliminados: () => cliente.get('/proveedores/eliminados'),
    restaurar: (id: number) => cliente.patch(`/proveedores/${id}/restaurar`),
};
export const movimientosApi = {
    listar: (p: Record<string, unknown> = {}) => cliente.get('/movimientos', { params: p }),
    crear: (d: unknown) => cliente.post('/movimientos', d),
};
export const estadisticasApi = {
    resumen: () => cliente.get('/estadisticas/resumen'),
    masVendidos: (p: Record<string, unknown> = {}) =>
        cliente.get('/estadisticas/mas-vendidos', { params: p }),
    stock: (p: Record<string, unknown> = {}) => cliente.get('/estadisticas/stock', { params: p }),
    porDia: (p: Record<string, unknown> = {}) =>
        cliente.get('/estadisticas/movimientos-por-dia', { params: p }),
    porCategoria: (p: Record<string, unknown> = {}) =>
        cliente.get('/estadisticas/ventas-por-categoria', { params: p }),
};
export const reportesApi = {
    inventario: (p: Record<string, unknown>) =>
        cliente.get('/reportes/inventario', { params: p, responseType: 'blob' }),
    movimientos: (p: Record<string, unknown>) =>
        cliente.get('/reportes/movimientos', { params: p, responseType: 'blob' }),
};
export const adminApi = {
    usuarios: () => cliente.get('/usuarios'),
    usuariosEliminados: () => cliente.get('/usuarios/eliminados'),
    crearUsuario: (d: unknown) => cliente.post('/usuarios', d),
    editarUsuario: (id: number, d: unknown) => cliente.patch(`/usuarios/${id}`, d),
    eliminarUsuario: (id: number) => cliente.delete(`/usuarios/${id}`),
    restaurarUsuario: (id: number) => cliente.patch(`/usuarios/${id}/restaurar`),
    desbloquear: (id: number) => cliente.patch(`/usuarios/${id}/desbloquear`),
    bitacora: (p: Record<string, unknown> = {}) => cliente.get('/bitacora', { params: p }),
};
