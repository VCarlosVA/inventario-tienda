
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from 'react';
import { authApi } from '../api/api';
import type { Usuario, Sesion } from '../types';

interface AuthCtx {
    usuario: Usuario | null;
    token: string | null;
    cargando: boolean;
    iniciar: (s: Sesion) => void;
    cerrar: () => Promise<void>;
}

const Contexto = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [token, setToken] = useState<string | null>(
        () => localStorage.getItem('inventario_token'),
    );

    const [usuario, setUsuario] = useState<Usuario | null>(() => {
        try {
            return JSON.parse(
                localStorage.getItem('inventario_usuario') || 'null',
            ) as Usuario | null;
        } catch {
            return null;
        }
    });

    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        let activo = true;

        if (!token) {
            setCargando(false);
            return () => {
                activo = false;
            };
        }

        setCargando(true);

        authApi
            .perfil()
            .then((r) => {
                if (!activo) return;

                const u = r.data as Usuario;
                const previo = JSON.parse(
                    localStorage.getItem('inventario_usuario') || 'null',
                ) as Usuario | null;

                const combinado = { ...previo, ...u };

                setUsuario(combinado);
                localStorage.setItem(
                    'inventario_usuario',
                    JSON.stringify(combinado),
                );
            })
            .catch(() => {
                if (!activo) return;

                localStorage.removeItem('inventario_token');
                localStorage.removeItem('inventario_usuario');
                setToken(null);
                setUsuario(null);
            })
            .finally(() => {
                if (activo) setCargando(false);
            });

        return () => {
            activo = false;
        };
    }, [token]);

    const iniciar = useCallback((s: Sesion) => {
        localStorage.setItem('inventario_token', s.access_token);
        localStorage.setItem('inventario_usuario', JSON.stringify(s.usuario));
        setToken(s.access_token);
        setUsuario(s.usuario);
    }, []);

    const cerrar = useCallback(async () => {
        try {
            if (token) await authApi.logout();
        } finally {
            localStorage.removeItem('inventario_token');
            localStorage.removeItem('inventario_usuario');
            setToken(null);
            setUsuario(null);
        }
    }, [token]);

    const valor = useMemo(
        () => ({ usuario, token, cargando, iniciar, cerrar }),
        [usuario, token, cargando, iniciar, cerrar],
    );

    return (
        <Contexto.Provider value={valor}>
            {children}
        </Contexto.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    const c = useContext(Contexto);

    if (!c) {
        throw new Error('useAuth debe usarse dentro de AuthProvider');
    }

    return c;
}
