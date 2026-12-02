import { ChevronLeft, ChevronRight } from 'lucide-react';

const OPCIONES_FILAS = [10, 20, 50, 100];

interface Props {
    pagina: number;
    paginas: number;
    total: number;
    limite: number;
    onPagina: (pagina: number) => void;
    onLimite: (limite: number) => void;
}

export default function Paginacion({ pagina, paginas, total, limite, onPagina, onLimite }: Props) {
    if (total === 0) return null;
    const primero = (pagina - 1) * limite + 1;
    const ultimo = Math.min(pagina * limite, total);
    const totalPaginas = Math.max(paginas, 1);
    return (
        <nav className="paginacion" aria-label="Paginación">
            <div>
                Mostrando{' '}
                <strong>
                    {primero}–{ultimo}
                </strong>{' '}
                de <strong>{total}</strong>
            </div>
            <div className="paginacion-controles">
                <label className="paginacion-filas">
                    Filas
                    <select value={limite} onChange={(e) => onLimite(Number(e.target.value))}>
                        {OPCIONES_FILAS.map((n) => (
                            <option key={n} value={n}>
                                {n}
                            </option>
                        ))}
                    </select>
                </label>
                <button
                    type="button"
                    className="btn btn-secundario"
                    disabled={pagina <= 1}
                    onClick={() => onPagina(pagina - 1)}
                >
                    <ChevronLeft size={16} /> Anterior
                </button>
                <span className="paginacion-pagina">
                    Página {pagina} de {totalPaginas}
                </span>
                <button
                    type="button"
                    className="btn btn-secundario"
                    disabled={pagina >= totalPaginas}
                    onClick={() => onPagina(pagina + 1)}
                >
                    Siguiente <ChevronRight size={16} />
                </button>
            </div>
        </nav>
    );
}
