import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Search } from 'lucide-react';
import { productosApi } from '../api/api';
import { mensajeError } from '../api/cliente';
import { useDebounce } from '../hooks/useDebounce';
import { ETIQUETA_STOCK, estadoStock } from '../lib/formato';
import type { Producto } from '../types';

const MAX_RESULTADOS = 8;

interface Props {
    producto: Producto | null;
    onChange: (producto: Producto | null) => void;
    autoFocus?: boolean;
    placeholder?: string;
    etiqueta?: string;
    etiquetaQuitar?: string;
}

// Buscador de producto: escribe parte del nombre o del código; la búsqueda la hace el servidor.
// Teclado: flechas para moverse, Enter para elegir, Escape para cerrar la lista.
export default function SelectorProducto({
    producto,
    onChange,
    autoFocus = false,
    placeholder = 'Buscar por nombre o código...',
    etiqueta = 'Buscar producto',
    etiquetaQuitar = 'Cambiar',
}: Props) {
    const idBase = useId();
    const idLista = `${idBase}-lista`;
    const [texto, setTexto] = useState('');
    const [abierto, setAbierto] = useState(false);
    const [resultados, setResultados] = useState<Producto[]>([]);
    // Texto para el que se cargó la lista actual (null = aún no se cargó nada)
    const [consulta, setConsulta] = useState<string | null>(null);
    const [error, setError] = useState('');
    const [activo, setActivo] = useState(0);
    const textoDiferido = useDebounce(texto.trim(), 300);
    const ultimaPeticion = useRef(0);
    const entrada = useRef<HTMLInputElement>(null);
    const enfocarAlQuitar = useRef(false);
    // Enter pulsado mientras aún se buscaba (por ejemplo, un lector de código de barras)
    const enterPendiente = useRef(false);
    // La lista solo es vigente si se cargó para EXACTAMENTE el texto que hay ahora.
    // Si no, lo que se ve es de una búsqueda anterior y no debe poder elegirse.
    const buscando = consulta !== texto.trim();

    useEffect(() => {
        if (!abierto || producto) return;
        // Si se escribe rápido, una respuesta vieja no debe pisar a la nueva
        const peticion = ++ultimaPeticion.current;
        setError('');
        productosApi
            .listar({ pagina: 1, limite: MAX_RESULTADOS, buscar: textoDiferido || undefined })
            .then((r) => {
                if (peticion !== ultimaPeticion.current) return;
                setResultados(r.data.datos || []);
                setActivo(0);
                setConsulta(textoDiferido);
            })
            .catch((e) => {
                if (peticion !== ultimaPeticion.current) return;
                setResultados([]);
                setError(mensajeError(e));
                setConsulta(textoDiferido);
            });
    }, [abierto, producto, textoDiferido]);

    // Al pulsar "Cambiar", el cursor vuelve al buscador
    useEffect(() => {
        if (!producto && enfocarAlQuitar.current) {
            enfocarAlQuitar.current = false;
            entrada.current?.focus();
        }
    }, [producto]);

    const elegir = useCallback(
        (p: Producto) => {
            enterPendiente.current = false;
            onChange(p);
            setTexto('');
            setConsulta(null); // al volver a abrir se recarga: el stock pudo cambiar
            setAbierto(false);
        },
        [onChange],
    );

    // Si se pulsó Enter durante la búsqueda: al llegar el resultado se elige solo cuando hay UN único
    // producto (lo normal con un código de barras). Con varios, se deja la lista para que la persona elija.
    useEffect(() => {
        if (!buscando && enterPendiente.current) {
            enterPendiente.current = false;
            if (resultados.length === 1) elegir(resultados[0]);
        }
    }, [buscando, resultados, elegir]);

    function teclado(e: KeyboardEvent<HTMLInputElement>) {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setAbierto(true);
            setActivo((i) => Math.min(i + 1, Math.max(resultados.length - 1, 0)));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActivo((i) => Math.max(i - 1, 0));
        } else if (e.key === 'Enter' && abierto) {
            if (buscando) {
                // Nunca se elige de una lista desactualizada: se espera a que llegue la búsqueda actual
                e.preventDefault();
                enterPendiente.current = true;
            } else if (resultados[activo]) {
                e.preventDefault();
                elegir(resultados[activo]);
            }
        } else if (e.key === 'Escape' && abierto) {
            e.stopPropagation();
            setAbierto(false);
        }
    }

    if (producto) {
        const estado = estadoStock(producto.stock, producto.stockMinimo);
        return (
            <div className="producto-elegido">
                <div className="producto-elegido-datos">
                    <strong>{producto.nombre}</strong>
                    <span>
                        {producto.codigo} · Stock: {producto.stock} {producto.unidad}
                    </span>
                </div>
                <span className={`etiqueta-stock stock-${estado}`}>{ETIQUETA_STOCK[estado]}</span>
                <button
                    type="button"
                    className="btn btn-texto"
                    onClick={() => {
                        enfocarAlQuitar.current = true;
                        onChange(null);
                    }}
                >
                    {etiquetaQuitar}
                </button>
            </div>
        );
    }

    return (
        <div
            className="selector-producto"
            onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setAbierto(false);
            }}
        >
            <div className="buscador">
                <Search size={17} />
                <input
                    ref={entrada}
                    role="combobox"
                    aria-label={etiqueta}
                    aria-expanded={abierto}
                    aria-controls={idLista}
                    aria-autocomplete="list"
                    aria-activedescendant={
                        abierto && resultados[activo] ? `${idBase}-op-${resultados[activo].id}` : undefined
                    }
                    value={texto}
                    placeholder={placeholder}
                    autoComplete="off"
                    autoFocus={autoFocus}
                    onChange={(e) => {
                        enterPendiente.current = false;
                        setTexto(e.target.value);
                        setAbierto(true);
                    }}
                    onFocus={() => setAbierto(true)}
                    onKeyDown={teclado}
                />
            </div>
            {abierto && (
                <ul id={idLista} role="listbox" aria-busy={buscando} className={`selector-lista ${buscando ? 'selector-buscando' : ''}`}>
                    {buscando && resultados.length === 0 && <li className="selector-estado">Buscando...</li>}
                    {error && <li className="selector-estado selector-error">{error}</li>}
                    {!buscando && !error && resultados.length === 0 && (
                        <li className="selector-estado">Ningún producto coincide.</li>
                    )}
                    {resultados.map((p, i) => {
                        const estado = estadoStock(p.stock, p.stockMinimo);
                        return (
                            <li
                                key={p.id}
                                id={`${idBase}-op-${p.id}`}
                                role="option"
                                aria-selected={i === activo}
                                className={`selector-opcion ${i === activo ? 'activa' : ''}`}
                                // mousedown no quita el foco del campo, así el clic llega a elegir
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => elegir(p)}
                                onMouseEnter={() => setActivo(i)}
                            >
                                <span className="selector-opcion-nombre">
                                    <strong>{p.nombre}</strong>
                                    <small>{p.codigo}</small>
                                </span>
                                <span className={`etiqueta-stock stock-${estado}`}>
                                    {p.stock} {p.unidad}
                                </span>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
