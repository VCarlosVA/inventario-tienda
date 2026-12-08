import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
    type ReactNode,
} from 'react';
import { useAuth } from './AuthContext';
import type { Producto } from '../types';

type ItemCarrito = { producto: Producto; cantidad: number };
interface EstadoCarrito {
    items: ItemCarrito[];
    metodoPago: string;
    observacion: string;
}
interface CarritoApi extends EstadoCarrito {
    setItems: (actualizar: (actual: ItemCarrito[]) => ItemCarrito[]) => void;
    setMetodoPago: (valor: string) => void;
    setObservacion: (valor: string) => void;
    limpiar: () => void;
}

const ContextoCarrito = createContext<CarritoApi | null>(null);
const estadoInicial: EstadoCarrito = { items: [], metodoPago: 'efectivo', observacion: '' };
const claveCarrito = (usuarioId: number) => `inventario_carrito_${usuarioId}`;

export function CarritoProvider({ children }: { children: ReactNode }) {
    const { usuario } = useAuth();
    const [items, setItemsEstado] = useState<ItemCarrito[]>([]);
    const [metodoPago, setMetodoPagoEstado] = useState('efectivo');
    const [observacion, setObservacionEstado] = useState('');
    const [usuarioCargado, setUsuarioCargado] = useState<number | null>(null);
    const usuarioAnterior = useRef<number | null>(null);

    useEffect(() => {
        const id = usuario?.id ?? null;
        if (usuarioAnterior.current !== null && usuarioAnterior.current !== id) {
            sessionStorage.removeItem(claveCarrito(usuarioAnterior.current));
        }
        usuarioAnterior.current = id;

        if (id === null) {
            setItemsEstado([]);
            setMetodoPagoEstado('efectivo');
            setObservacionEstado('');
            setUsuarioCargado(null);
            return;
        }

        try {
            const guardado = sessionStorage.getItem(claveCarrito(id));
            const estado = guardado ? (JSON.parse(guardado) as EstadoCarrito) : estadoInicial;
            setItemsEstado(Array.isArray(estado.items) ? estado.items : []);
            setMetodoPagoEstado(typeof estado.metodoPago === 'string' ? estado.metodoPago : 'efectivo');
            setObservacionEstado(typeof estado.observacion === 'string' ? estado.observacion : '');
        } catch {
            setItemsEstado([]);
            setMetodoPagoEstado('efectivo');
            setObservacionEstado('');
            sessionStorage.removeItem(claveCarrito(id));
        }
        setUsuarioCargado(id);
    }, [usuario?.id]);

    useEffect(() => {
        const id = usuario?.id;
        if (id === undefined || usuarioCargado !== id) return;
        const estado: EstadoCarrito = { items, metodoPago, observacion };
        if (items.length === 0 && metodoPago === 'efectivo' && observacion === '') {
            sessionStorage.removeItem(claveCarrito(id));
        } else {
            sessionStorage.setItem(claveCarrito(id), JSON.stringify(estado));
        }
    }, [items, metodoPago, observacion, usuario?.id, usuarioCargado]);

    const setItems = useCallback((actualizar: (actual: ItemCarrito[]) => ItemCarrito[]) => {
        setItemsEstado(actualizar);
    }, []);
    const setMetodoPago = useCallback((valor: string) => setMetodoPagoEstado(valor), []);
    const setObservacion = useCallback((valor: string) => setObservacionEstado(valor), []);
    const limpiar = useCallback(() => {
        setItemsEstado([]);
        setMetodoPagoEstado('efectivo');
        setObservacionEstado('');
        if (usuario) sessionStorage.removeItem(claveCarrito(usuario.id));
    }, [usuario]);

    return (
        <ContextoCarrito.Provider value={{ items, metodoPago, observacion, setItems, setMetodoPago, setObservacion, limpiar }}>
            {children}
        </ContextoCarrito.Provider>
    );
}

<<<<<<< HEAD
// eslint-disable-next-line react-refresh/only-export-components
=======
>>>>>>> 24d09d6789e10f2db59345aeae8763ac8e430f2b
export function useCarrito() {
    const contexto = useContext(ContextoCarrito);
    if (!contexto) throw new Error('useCarrito debe usarse dentro de CarritoProvider');
    return contexto;
}
