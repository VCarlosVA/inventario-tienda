import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { AvisosContext, type TipoAviso } from './avisos';

interface Aviso {
    id: number;
    tipo: TipoAviso;
    texto: string;
}
// Cuánto tiempo queda visible cada aviso (los de advertencia y error, más)
const DURACION_MS: Record<TipoAviso, number> = { exito: 4000, info: 4000, aviso: 7000, error: 8000 };
const MAXIMO_VISIBLES = 4;

export function AvisosProvider({ children }: { children: ReactNode }) {
    const [avisos, setAvisos] = useState<Aviso[]>([]);
    const siguienteId = useRef(0);
    const cerrar = useCallback((id: number) => {
        setAvisos((lista) => lista.filter((a) => a.id !== id));
    }, []);
    const avisar = useCallback(
        (tipo: TipoAviso, texto: string) => {
            const id = ++siguienteId.current;
            setAvisos((lista) => [...lista.slice(-(MAXIMO_VISIBLES - 1)), { id, tipo, texto }]);
            window.setTimeout(() => cerrar(id), DURACION_MS[tipo]);
        },
        [cerrar],
    );
    const api = useMemo(() => ({ avisar }), [avisar]);
    return (
        <AvisosContext.Provider value={api}>
            {children}
            <div className="avisos" aria-live="polite" aria-relevant="additions">
                {avisos.map((a) => (
                    <div
                        key={a.id}
                        className={`aviso-item aviso-${a.tipo}`}
                        role={a.tipo === 'error' ? 'alert' : 'status'}
                    >
                        <span>{a.texto}</span>
                        <button
                            type="button"
                            className="aviso-cerrar"
                            aria-label="Cerrar aviso"
                            onClick={() => cerrar(a.id)}
                        >
                            <X size={15} />
                        </button>
                    </div>
                ))}
            </div>
        </AvisosContext.Provider>
    );
}
