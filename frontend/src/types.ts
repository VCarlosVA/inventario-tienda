export type Rol = 'administrador' | 'vendedor';
export interface Usuario {
    id: number;
    nombre: string;
    correo: string;
    rol: Rol;
}
export interface UsuarioAdministracion extends Usuario {
    bloqueadoHasta?: string | null;
    eliminadoEn?: string | null;
}
export interface RegistroBitacora {
    id: number;
    usuarioId: number;
    correo: string;
    evento: 'ingreso' | 'salida';
    ip: string;
    navegador: string;
    creadoEn: string;
}
export interface Sesion {
    access_token: string;
    tipo: string;
    expiraEnSegundos: number;
    usuario: Usuario;
}
export interface Pagina<T> {
    datos: T[];
    total: number;
    pagina: number;
    limite: number;
    paginas: number;
}
export interface Categoria {
    id: number;
    nombre: string;
    descripcion?: string;
}
export interface Proveedor {
    id: number;
    nombre: string;
    contacto?: string;
    telefono?: string;
    correo?: string;
    direccion?: string;
}
export interface Producto {
    id: number;
    codigo: string;
    nombre: string;
    descripcion?: string;
    imagenUrl?: string | null;
    categoriaId: number;
    proveedorId: number;
    categoria?: Categoria;
    proveedor?: Proveedor;
    stock: number;
    stockMinimo: number;
    unidad: string;
    precioCompra: number;
    precioVenta: number;
}
export interface Movimiento {
    id: number;
    productoId?: number;
    tipo: 'entrada' | 'salida';
    motivo: string;
    cantidad: number;
    precioUnitario: number;
    observacion?: string;
    stockAnterior: number;
    stockResultante: number;
    creadoEn: string;
    producto?: Producto;
    usuario?: Usuario;
}
export interface Captcha {
    captchaId: string;
    imagen: string;
    expiraEnSegundos: number;
}
export interface Resumen {
    inventario: {
        totalProductos: number;
        unidadesEnStock: number;
        valorInventarioCompra: number;
        valorInventarioVenta: number;
        productosStockBajo: number;
        productosSinStock: number;
    };
    ventasHoy: { unidades: number; ingresos: number; fecha: string };
    ventasMes: { unidades: number; ingresos: number; desde: string; hasta: string };
}
