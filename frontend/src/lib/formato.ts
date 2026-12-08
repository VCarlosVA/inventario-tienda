const formatoBs = new Intl.NumberFormat('es-BO', { style: 'currency', currency: 'BOB' });
export const bs = (n: number) => formatoBs.format(n);

export type EstadoStock = 'sin_stock' | 'bajo' | 'normal';

export function estadoStock(stock: number, minimo: number): EstadoStock {
    if (stock <= 0) return 'sin_stock';
    return stock <= minimo ? 'bajo' : 'normal';
}

export const ETIQUETA_STOCK: Record<EstadoStock, string> = {
    sin_stock: 'Sin stock',
    bajo: 'Stock bajo',
    normal: 'Disponible',
};
