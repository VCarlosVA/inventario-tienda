import type { ReactNode } from 'react';
import { LoaderCircle, Plus, Search } from 'lucide-react';
export function Boton({
    children,
    onClick,
    kind = 'primario',
    type = 'button',
    disabled = false,
}: {
    children: ReactNode;
    onClick?: () => void;
    kind?: 'primario' | 'secundario' | 'peligro' | 'texto';
    type?: 'button' | 'submit';
    disabled?: boolean;
}) {
    return (
        <button type={type} disabled={disabled} className={`btn btn-${kind}`} onClick={onClick}>
            {children}
        </button>
    );
}
export function Cargando() {
    return (
        <div className="estado">
            <LoaderCircle className="girando" /> Cargando información...
        </div>
    );
}
export function Vacio({ texto = 'No hay registros para mostrar.' }: { texto?: string }) {
    return <div className="estado-vacio">{texto}</div>;
}
export function Encabezado({
    titulo,
    descripcion,
    accion,
}: {
    titulo: string;
    descripcion: string;
    accion?: ReactNode;
}) {
    return (
        <div className="encabezado-pagina">
            <div>
                <h2>{titulo}</h2>
                <p>{descripcion}</p>
            </div>
            {accion}
        </div>
    );
}
export function Buscador({
    valor,
    onChange,
    placeholder = 'Buscar...',
}: {
    valor: string;
    onChange: (v: string) => void;
    placeholder?: string;
}) {
    return (
        <div className="buscador">
            <Search size={17} />
            <input
                value={valor}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
            />
        </div>
    );
}
